// Package one Ollama model for transfer to an air-gapped machine.
//
// The AI analyst runs fully offline against a local Ollama server, but Ollama
// still has to HAVE the model, and `ollama pull` needs internet. On a machine
// that already has the model, this script copies exactly the files that one
// model is made of (its manifest plus the blobs the manifest references, and
// nothing else) into a single archive. Extract that archive into the Ollama
// models directory on the air-gapped box and the model is there, no pull.
//
//   node scripts/pack-ollama-model.mjs llama3.2
//   node scripts/pack-ollama-model.mjs llama3.2:3b --dry-run
//   OLLAMA_MODELS=/data/ollama node scripts/pack-ollama-model.mjs qwen2.5
//
// On the target:
//   tar -xzf heaven-geointel-ollama-<model>.tar.gz -C "$HOME/.ollama/models"
//   ollama serve
// then pick the model in the app's AI-analyst panel. See OFFLINE.md.

import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { pathToFileURL } from "node:url";

const ROOT = path.resolve(path.dirname(pathToFileURL(import.meta.url).pathname), "..");

/**
 * Turn an Ollama model reference into the relative path of its manifest file,
 * matching Ollama's on-disk layout under <models>/manifests/.
 * Examples: "llama3.2" -> registry.ollama.ai/library/llama3.2/latest.
 */
export function parseModelRef(model) {
  let ref = String(model).trim();
  if (!ref) throw new Error("empty model name");
  let tag = "latest";
  const lastColon = ref.lastIndexOf(":");
  const lastSlash = ref.lastIndexOf("/");
  // A colon after the final slash is the tag separator; a colon inside a host
  // (host:port) sits before a slash and is left alone.
  if (lastColon > lastSlash) {
    tag = ref.slice(lastColon + 1);
    ref = ref.slice(0, lastColon);
  }
  const parts = ref.split("/").filter(Boolean);
  let registry, namespace, name;
  if (parts.length === 1) {
    registry = "registry.ollama.ai";
    namespace = "library";
    name = parts[0];
  } else if (parts.length === 2) {
    registry = "registry.ollama.ai";
    namespace = parts[0];
    name = parts[1];
  } else {
    registry = parts[0];
    name = parts[parts.length - 1];
    namespace = parts.slice(1, -1).join("/");
  }
  const manifestRel = ["manifests", registry, namespace, name, tag].join("/");
  return { registry, namespace, name, tag, manifestRel };
}

/** blob digest "sha256:abc" -> relative path "blobs/sha256-abc". */
export function blobRel(digest) {
  return ["blobs", String(digest).replace(":", "-")].join("/");
}

/** All blob digests a manifest references: its config, then each layer, in order. */
export function manifestDigests(manifest) {
  const out = [];
  if (manifest && manifest.config && manifest.config.digest) out.push(manifest.config.digest);
  if (manifest && Array.isArray(manifest.layers)) {
    for (const layer of manifest.layers) if (layer && layer.digest) out.push(layer.digest);
  }
  return out;
}

function modelsDir() {
  return process.env.OLLAMA_MODELS && process.env.OLLAMA_MODELS.trim()
    ? process.env.OLLAMA_MODELS.trim()
    : path.join(os.homedir(), ".ollama", "models");
}

function die(m) {
  console.error(`\x1b[0;31m[x]\x1b[0m ${m}`);
  process.exit(1);
}

function main(argv) {
  const dryRun = argv.includes("--dry-run");
  const model = argv.find((a) => !a.startsWith("--"));
  if (!model) die("Usage: node scripts/pack-ollama-model.mjs <model> [--dry-run]");

  const base = modelsDir();
  if (!fs.existsSync(base)) {
    die(`Ollama models directory not found: ${base}\n    Install Ollama and pull the model first, or set OLLAMA_MODELS.`);
  }

  const ref = parseModelRef(model);
  const manifestAbs = path.join(base, ...ref.manifestRel.split("/"));
  if (!fs.existsSync(manifestAbs)) {
    die(`No local manifest for "${model}" at ${manifestAbs}\n    Pull it first:  ollama pull ${model}`);
  }

  const manifest = JSON.parse(fs.readFileSync(manifestAbs, "utf8"));
  const members = [ref.manifestRel, ...manifestDigests(manifest).map(blobRel)];

  let total = 0;
  for (const rel of members) {
    const abs = path.join(base, ...rel.split("/"));
    if (!fs.existsSync(abs)) die(`Referenced file is missing from the model store: ${rel}`);
    total += fs.statSync(abs).size;
  }
  const mb = (total / 1048576).toFixed(1);

  console.log(`\nModel:   ${model}  (tag ${ref.tag})`);
  console.log(`Store:   ${base}`);
  console.log(`Files:   ${members.length} (1 manifest + ${members.length - 1} blobs)`);
  for (const rel of members) console.log(`   ${rel}`);
  console.log(`Total:   ${mb} MB`);

  if (dryRun) {
    console.log("\n(dry run) nothing written. Drop --dry-run to create the archive.\n");
    return;
  }

  const outDir = path.join(ROOT, "dist-offline");
  fs.mkdirSync(outDir, { recursive: true });
  const safe = `${ref.name}-${ref.tag}`.replace(/[^A-Za-z0-9._-]/g, "_");
  const outFile = path.join(outDir, `heaven-geointel-ollama-${safe}.tar.gz`);

  // Pack with paths relative to the models dir, so the archive extracts straight
  // back into another machine's models dir with the same layout.
  execFileSync("tar", ["-czf", outFile, "-C", base, ...members], { stdio: "ignore" });

  console.log(`\n\x1b[0;32m[ok]\x1b[0m dist-offline/${path.basename(outFile)} (${mb} MB)`);
  console.log("On the air-gapped machine:");
  console.log(`   mkdir -p "$HOME/.ollama/models"`);
  console.log(`   tar -xzf ${path.basename(outFile)} -C "$HOME/.ollama/models"`);
  console.log("   ollama serve");
  console.log("Then choose the model in the app's AI-analyst panel.\n");
}

const isMain = import.meta.url === pathToFileURL(process.argv[1] || "").href;
if (isMain) main(process.argv.slice(2));
