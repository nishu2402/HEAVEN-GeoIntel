// HEAVEN-GeoIntel offline bundle builder.
//
// Run this ONCE on a machine that has internet. It produces self-contained
// archives that run on a machine with NO internet and NO Node installed: each
// archive carries the production app, every dependency it reaches at runtime,
// and an official Node runtime for the target operating system and CPU.
//
//   node scripts/pack-offline.mjs                 all default targets
//   node scripts/pack-offline.mjs --current       only this machine's OS/CPU
//   node scripts/pack-offline.mjs --targets linux-x64,win-x64
//   node scripts/pack-offline.mjs --node 22.14.0  pin a specific Node version
//   node scripts/pack-offline.mjs --skip-build    reuse an existing standalone build
//
// Output lands in dist-offline/ (git-ignored), one archive per target plus a
// SHA256SUMS.txt. The app build is the SAME standalone output the release
// workflow ships; this script only adds the runtime and the launchers so the
// result needs nothing on the far end.
//
// Why a bundled Node and not "just install Node": the whole point is an
// air-gapped box. Node's binaries are redistributable (Node core is MIT; it
// bundles V8, libuv and others under their own permissive licenses), and each
// one is verified here against the SHASUMS256.txt published next to it before
// it goes into a bundle.

import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import https from "node:https";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const ROOT = path.resolve(fileURLToPath(import.meta.url), "..", "..");
const OUT = path.join(ROOT, "dist-offline");
const CACHE = path.join(OUT, ".cache");
const STAGE_ROOT = path.join(OUT, ".stage");
const RUNTIME_DIR = path.join(ROOT, "scripts", "offline-runtime");

const C = { g: "\x1b[0;32m", y: "\x1b[1;33m", r: "\x1b[0;31m", c: "\x1b[0;36m", b: "\x1b[1m", x: "\x1b[0m" };
const ok = (m) => console.log(`${C.g}[ok]${C.x} ${m}`);
const info = (m) => console.log(`${C.c}[..]${C.x} ${m}`);
const warn = (m) => console.log(`${C.y}[!]${C.x} ${m}`);
const die = (m) => { console.error(`${C.r}[x]${C.x} ${m}`); process.exit(1); };

// os-arch tokens map to Node's own dist naming.
const TARGETS = {
  "linux-x64": { nodeOs: "linux", nodeArch: "x64", win: false },
  "linux-arm64": { nodeOs: "linux", nodeArch: "arm64", win: false },
  "darwin-arm64": { nodeOs: "darwin", nodeArch: "arm64", win: false },
  "darwin-x64": { nodeOs: "darwin", nodeArch: "x64", win: false },
  "win-x64": { nodeOs: "win", nodeArch: "x64", win: true },
  "win-arm64": { nodeOs: "win", nodeArch: "arm64", win: true },
};
const DEFAULT_TARGETS = ["linux-x64", "linux-arm64", "darwin-arm64", "darwin-x64", "win-x64"];

// ── CLI ──────────────────────────────────────────────────────────────────────
function parseArgs(argv) {
  const a = { targets: null, node: null, skipBuild: false, keepStage: false };
  for (let i = 0; i < argv.length; i++) {
    const t = argv[i];
    if (t === "--help" || t === "-h") { usage(); process.exit(0); }
    else if (t === "--current") a.targets = [`${nodeOsOf(process.platform)}-${process.arch}`];
    else if (t === "--targets") a.targets = String(argv[++i] || "").split(",").map((s) => s.trim()).filter(Boolean);
    else if (t === "--node") a.node = String(argv[++i] || "").trim();
    else if (t === "--skip-build") a.skipBuild = true;
    else if (t === "--keep-stage") a.keepStage = true;
    else die(`Unknown option: ${t}  (try --help)`);
  }
  if (!a.targets) a.targets = DEFAULT_TARGETS;
  for (const t of a.targets) if (!TARGETS[t]) die(`Unknown target "${t}". Known: ${Object.keys(TARGETS).join(", ")}`);
  return a;
}
function nodeOsOf(platform) {
  return platform === "win32" ? "win" : platform === "darwin" ? "darwin" : "linux";
}
function usage() {
  console.log(`HEAVEN-GeoIntel offline bundle builder

  node scripts/pack-offline.mjs [options]

  --current            Only build for this machine's OS and CPU.
  --targets a,b,c      Comma list from: ${Object.keys(TARGETS).join(", ")}.
  --node <ver>         Node version to bundle: a major ("22") or a full
                       version ("22.14.0"). Default: latest of the major in .nvmrc.
  --skip-build         Reuse the existing .next/standalone build.
  --keep-stage         Leave the unpacked stage folders in dist-offline/.stage.
  --help               This message.

Output: dist-offline/heaven-geointel-<version>-offline-<os>-<arch>.(tar.gz|zip)`);
}

// ── small helpers ─────────────────────────────────────────────────────────────
function sha256(buf) { return createHash("sha256").update(buf).digest("hex"); }
function appVersion() { return JSON.parse(fs.readFileSync(path.join(ROOT, "package.json"), "utf8")).version; }
function nvmrcMajor() {
  try { return String(parseInt(fs.readFileSync(path.join(ROOT, ".nvmrc"), "utf8").trim(), 10)); }
  catch { return "22"; }
}
function have(cmd) {
  try {
    execFileSync(cmd, ["--version"], { stdio: "ignore" });
    return true;
  } catch (e) {
    // A command that exists but rejects --version (macOS `unzip`, for one) still
    // counts as present. Only a spawn ENOENT means it is genuinely not installed.
    return Boolean(e) && e.code !== "ENOENT";
  }
}

/** GET a URL into a Buffer, following redirects. */
function fetchBuffer(url, redirects = 0) {
  return new Promise((resolve, reject) => {
    if (redirects > 5) return reject(new Error(`too many redirects for ${url}`));
    https.get(url, { headers: { "user-agent": "heaven-geointel-offline-packer" } }, (res) => {
      if (res.statusCode && res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        res.resume();
        const next = new URL(res.headers.location, url).toString();
        return resolve(fetchBuffer(next, redirects + 1));
      }
      if (res.statusCode !== 200) { res.resume(); return reject(new Error(`HTTP ${res.statusCode} for ${url}`)); }
      const chunks = [];
      res.on("data", (d) => chunks.push(d));
      res.on("end", () => resolve(Buffer.concat(chunks)));
    }).on("error", reject);
  });
}
const fetchText = async (url) => (await fetchBuffer(url)).toString("utf8");

// ── Node runtime resolution ────────────────────────────────────────────────
async function resolveNodeVersion(pin) {
  if (pin && /^\d+\.\d+\.\d+$/.test(pin)) return pin;
  const major = pin && /^\d+$/.test(pin) ? pin : nvmrcMajor();
  info(`Resolving the latest Node ${major}.x from nodejs.org ...`);
  const index = JSON.parse(await fetchText("https://nodejs.org/dist/index.json"));
  const hit = index.find((e) => e.version.startsWith(`v${major}.`));
  if (!hit) die(`No Node ${major}.x found in the dist index.`);
  return hit.version.replace(/^v/, "");
}

/**
 * Download (or reuse from cache) the official Node archive for a target,
 * verify its sha256 against SHASUMS256.txt, and return the archive path.
 */
async function ensureNodeArchive(version, t) {
  const { nodeOs, nodeArch, win } = TARGETS[t];
  const ext = win ? "zip" : "tar.gz";
  const name = `node-v${version}-${nodeOs}-${nodeArch}.${ext}`;
  const base = `https://nodejs.org/dist/v${version}/`;
  fs.mkdirSync(CACHE, { recursive: true });
  const dest = path.join(CACHE, name);

  // Published checksums for this version (cached once).
  const sumsPath = path.join(CACHE, `SHASUMS256-${version}.txt`);
  if (!fs.existsSync(sumsPath)) fs.writeFileSync(sumsPath, await fetchText(`${base}SHASUMS256.txt`));
  const sums = Object.fromEntries(
    fs.readFileSync(sumsPath, "utf8").trim().split("\n").map((l) => l.trim().split(/\s+/).reverse()),
  );
  const want = sums[name];
  if (!want) die(`${name} is not listed in SHASUMS256.txt for v${version} (unknown target?).`);

  if (fs.existsSync(dest) && sha256(fs.readFileSync(dest)) === want) {
    ok(`Node ${version} ${t} (cached, checksum verified)`);
    return { dest, name, version, sha: want, url: base + name };
  }
  info(`Downloading ${name} ...`);
  const buf = await fetchBuffer(base + name);
  const got = sha256(buf);
  if (got !== want) die(`Checksum mismatch for ${name}\n  expected ${want}\n  got      ${got}`);
  fs.writeFileSync(dest, buf);
  ok(`Node ${version} ${t} downloaded (${(buf.length / 1048576).toFixed(1)} MB, checksum verified)`);
  return { dest, name, version, sha: want, url: base + name };
}

/** Extract just the node binary for a target into <stage>/runtime. */
function extractNodeBinary(archive, version, t, stage) {
  const { nodeOs, nodeArch, win } = TARGETS[t];
  const inner = `node-v${version}-${nodeOs}-${nodeArch}`;
  const runtime = path.join(stage, "runtime");
  if (win) {
    if (!have("unzip")) die("`unzip` is required to extract the Windows Node runtime. Install it and re-run.");
    fs.mkdirSync(runtime, { recursive: true });
    execFileSync("unzip", ["-o", "-j", archive, `${inner}/node.exe`, "-d", runtime], { stdio: "ignore" });
    if (!fs.existsSync(path.join(runtime, "node.exe"))) die(`node.exe not found inside ${path.basename(archive)}.`);
  } else {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "hv-node-"));
    execFileSync("tar", ["-xzf", archive, "-C", tmp, `${inner}/bin/node`], { stdio: "ignore" });
    fs.mkdirSync(path.join(runtime, "bin"), { recursive: true });
    fs.copyFileSync(path.join(tmp, inner, "bin", "node"), path.join(runtime, "bin", "node"));
    fs.chmodSync(path.join(runtime, "bin", "node"), 0o755);
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

// ── app build + stage assembly ───────────────────────────────────────────────
function buildStandalone() {
  info("Building the standalone production bundle (BUILD_STANDALONE=1) ...");
  execFileSync(process.execPath, ["node_modules/next/dist/bin/next", "build"], {
    cwd: ROOT,
    stdio: "inherit",
    env: { ...process.env, BUILD_STANDALONE: "1", NEXT_TELEMETRY_DISABLED: "1" },
  });
  if (!fs.existsSync(path.join(ROOT, ".next", "standalone", "server.js"))) {
    die("Build finished but .next/standalone/server.js is missing. Is output:standalone gated on BUILD_STANDALONE?");
  }
  ok("Standalone build ready");
}

/** Lay out a runnable bundle for one target, mirroring the release workflow. */
function stageBundle(version, t, nodeMeta) {
  const { win } = TARGETS[t];
  const bundleName = `heaven-geointel-${version}-offline-${t}`;
  const stage = path.join(STAGE_ROOT, bundleName);
  fs.rmSync(stage, { recursive: true, force: true });
  fs.mkdirSync(stage, { recursive: true });

  // The standalone output: server.js, its traced node_modules, and its .next.
  fs.cpSync(path.join(ROOT, ".next", "standalone"), stage, { recursive: true });
  // standalone omits these on purpose; they are served, not imported.
  fs.cpSync(path.join(ROOT, ".next", "static"), path.join(stage, ".next", "static"), { recursive: true });
  fs.cpSync(path.join(ROOT, "public"), path.join(stage, "public"), { recursive: true });

  // Docs + the config template a user edits.
  for (const f of ["README.md", "LICENSE", "CHANGELOG.md", "SECURITY.md", "OFFLINE.md", ".env.example"]) {
    const src = path.join(ROOT, f);
    if (fs.existsSync(src)) fs.copyFileSync(src, path.join(stage, f));
  }

  // Launchers: start.cjs always; the shell launcher matching the target OS.
  fs.copyFileSync(path.join(RUNTIME_DIR, "start.cjs"), path.join(stage, "start.cjs"));
  if (win) {
    fs.copyFileSync(path.join(RUNTIME_DIR, "run.cmd"), path.join(stage, "run.cmd"));
  } else {
    const sh = path.join(stage, "run.sh");
    fs.copyFileSync(path.join(RUNTIME_DIR, "run.sh"), sh);
    fs.chmodSync(sh, 0o755);
  }

  extractNodeBinary(nodeMeta.dest, nodeMeta.version, t, stage);

  // Provenance for the bundled runtime.
  fs.writeFileSync(path.join(stage, "RUNTIME.txt"),
    [
      `HEAVEN-GeoIntel ${version} offline bundle for ${t}`,
      "",
      `Bundled Node runtime: v${nodeMeta.version} (${t})`,
      `Source:   ${nodeMeta.url}`,
      `SHA-256:  ${nodeMeta.sha}`,
      "",
      "Node.js is redistributed under its own license (MIT, plus the licenses of",
      "the components it bundles such as V8 and libuv). This archive adds it only",
      "so the app runs with nothing to install. See OFFLINE.md to get started.",
      "",
    ].join("\n"));

  return { stage, bundleName };
}

function archiveBundle(stage, bundleName, win) {
  const parent = path.dirname(stage);
  let outName;
  if (win && have("zip")) {
    outName = `${bundleName}.zip`;
    execFileSync("zip", ["-r", "-q", path.join(OUT, outName), bundleName], { cwd: parent, stdio: "ignore" });
  } else {
    if (win) warn("`zip` not found; writing a .tar.gz instead (Windows 10+ can extract it with `tar -xf`).");
    outName = `${bundleName}.tar.gz`;
    execFileSync("tar", ["-czf", path.join(OUT, outName), "-C", parent, bundleName], { stdio: "ignore" });
  }
  return outName;
}

// ── main ──────────────────────────────────────────────────────────────────────
(async () => {
  const args = parseArgs(process.argv.slice(2));
  const version = appVersion();
  console.log(`\n${C.b}HEAVEN-GeoIntel ${version} offline packer${C.x}  targets: ${args.targets.join(", ")}\n`);

  fs.mkdirSync(OUT, { recursive: true });

  if (args.skipBuild) {
    if (!fs.existsSync(path.join(ROOT, ".next", "standalone", "server.js"))) {
      die("--skip-build set but no standalone build found. Run without it once.");
    }
    ok("Reusing existing standalone build (--skip-build)");
  } else {
    buildStandalone();
  }

  const nodeVersion = await resolveNodeVersion(args.node);
  ok(`Bundling Node v${nodeVersion}`);

  const produced = [];
  for (const t of args.targets) {
    console.log(`\n${C.b}── ${t} ──${C.x}`);
    const nodeMeta = await ensureNodeArchive(nodeVersion, t);
    const { stage, bundleName } = stageBundle(version, t, nodeMeta);
    const outName = archiveBundle(stage, bundleName, TARGETS[t].win);
    const size = (fs.statSync(path.join(OUT, outName)).size / 1048576).toFixed(1);
    ok(`${outName} (${size} MB)`);
    produced.push(outName);
  }

  // One checksum file for everything produced this run.
  const lines = produced.map((n) => `${sha256(fs.readFileSync(path.join(OUT, n)))}  ${n}`);
  fs.writeFileSync(path.join(OUT, "SHA256SUMS.txt"), lines.join("\n") + "\n");
  ok("dist-offline/SHA256SUMS.txt written");

  if (!args.keepStage) fs.rmSync(STAGE_ROOT, { recursive: true, force: true });

  console.log(`\n${C.g}${C.b}Done.${C.x} ${produced.length} bundle(s) in dist-offline/`);
  console.log("Copy the one matching the target machine, extract it, and run run.sh (Linux/macOS) or run.cmd (Windows).");
  console.log("See OFFLINE.md for the air-gapped setup, including Ollama.\n");
})().catch((e) => die(e && e.stack ? e.stack : String(e)));
