import { describe, it, expect } from "vitest";
// Plain-Node helper, imported for its pure parsing functions. Importing it must
// not touch the filesystem or read ~/.ollama: the module guards its CLI main
// behind an `is this the entry point` check, exactly like scripts/audit-gate.mjs.
import { parseModelRef, blobRel, manifestDigests } from "../scripts/pack-ollama-model.mjs";

describe("parseModelRef maps an Ollama model name to its on-disk manifest path", () => {
  it("defaults a bare name to the library namespace and the latest tag", () => {
    expect(parseModelRef("llama3.2")).toEqual({
      registry: "registry.ollama.ai",
      namespace: "library",
      name: "llama3.2",
      tag: "latest",
      manifestRel: "manifests/registry.ollama.ai/library/llama3.2/latest",
    });
  });

  it("reads an explicit tag after the final colon", () => {
    const r = parseModelRef("llama3.2:3b");
    expect(r.tag).toBe("3b");
    expect(r.manifestRel).toBe("manifests/registry.ollama.ai/library/llama3.2/3b");
  });

  it("keeps a user namespace when one is given", () => {
    const r = parseModelRef("library/qwen2.5");
    expect(r).toMatchObject({ namespace: "library", name: "qwen2.5", tag: "latest" });
  });

  it("treats a three-part ref as registry / namespace / name and leaves a host:port colon alone", () => {
    const r = parseModelRef("example.com:5000/team/custom:v2");
    expect(r).toMatchObject({
      registry: "example.com:5000",
      namespace: "team",
      name: "custom",
      tag: "v2",
    });
    expect(r.manifestRel).toBe("manifests/example.com:5000/team/custom/v2");
  });

  it("rejects an empty name", () => {
    expect(() => parseModelRef("   ")).toThrow();
  });
});

describe("blobRel turns a digest into Ollama's blob filename", () => {
  it("swaps the colon for a dash under blobs/", () => {
    expect(blobRel("sha256:abc123")).toBe("blobs/sha256-abc123");
  });
});

describe("manifestDigests collects the config then every layer, in order", () => {
  it("returns the config digest first, then the layers", () => {
    const manifest = {
      config: { digest: "sha256:cfg" },
      layers: [{ digest: "sha256:l1" }, { digest: "sha256:l2" }],
    };
    expect(manifestDigests(manifest)).toEqual(["sha256:cfg", "sha256:l1", "sha256:l2"]);
  });

  it("tolerates a manifest with no config and no layers", () => {
    expect(manifestDigests({})).toEqual([]);
    expect(manifestDigests(null)).toEqual([]);
  });

  it("skips a layer entry that carries no digest", () => {
    const manifest = { layers: [{ digest: "sha256:ok" }, { size: 10 }] };
    expect(manifestDigests(manifest)).toEqual(["sha256:ok"]);
  });
});
