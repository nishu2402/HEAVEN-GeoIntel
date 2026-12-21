# Offline / air-gapped deployment

Run HEAVEN-GeoIntel on a machine with **no internet**. You build a self contained
bundle once on a machine that does have internet, copy it across, and run it. The
bundle carries the whole app, every runtime dependency, and a Node.js runtime for the
target operating system, so the offline machine needs **nothing installed**: no `npm`,
no Node, no network.

The only "online" piece in a typical air-gapped setup is a local [Ollama](https://ollama.com)
server for the AI analyst, which talks to the app over loopback and needs no internet
once its model is present. Getting that model onto the box is covered below.

## What works offline, and what does not

This is an OSINT tool, so be clear about the boundary before you deploy.

**Fully offline (works with no internet at all):**

- The **AI analyst**, through a local Ollama server. The evidence bundle is sent only to
  `127.0.0.1`, nothing leaves the machine.
- The **universal file metadata engine** (EXIF, GPS, document and media internals, hashes,
  entropy): it reads files you give it, so it never needs the network.
- The **crypto workbench** (hashing, encoding, AES), computed in the browser and on the server.
- Every **bundled dataset**: OFAC and other sanctions lists, the breach catalogs, area
  codes, MCC/MNC carrier data, and phone number parsing. These ship inside the app.

**Needs the internet (a no internet machine cannot do these):**

- Live recon that reaches out to a target or a third party: DNS and DoH, the breach APIs
  (HIBP, XON, LeakCheck and friends), the username sweep across 600 plus sites, IP
  intelligence, certificate transparency, Wayback, and typosquat probing.

On an offline machine those live sources are simply unreachable, and the app reports them
as **unreachable** rather than inventing a result. Nothing breaks: you still get the full
UI, the offline modes above, and a clear note on anything that could not be reached. The
install and the app are 100% offline; the live lookups are not, because the data they
return lives on the public internet, not on your disk.

## 1. Build the bundle (on a machine with internet)

Clone or copy the repository onto a machine that has internet and Node 20.9 or newer,
then:

```bash
npm install
npm run pack:offline
```

That builds the production app and writes one archive per target into `dist-offline/`,
plus a `SHA256SUMS.txt`. Build only what you need instead of all targets:

```bash
npm run pack:offline -- --current                    # just this machine's OS and CPU
npm run pack:offline -- --targets linux-x64,win-x64  # a specific set
npm run pack:offline -- --node 22.14.0               # pin an exact Node version
```

Targets and the archive you take to the offline machine:

| Target machine | Use this archive |
| --- | --- |
| Linux, Intel/AMD 64 bit (most Ubuntu desktops and servers) | `...-offline-linux-x64.tar.gz` |
| Linux, ARM64 (Raspberry Pi 5, ARM servers) | `...-offline-linux-arm64.tar.gz` |
| macOS, Apple Silicon (M1 and later) | `...-offline-darwin-arm64.tar.gz` |
| macOS, Intel | `...-offline-darwin-x64.tar.gz` |
| Windows, 64 bit | `...-offline-win-x64.zip` |

The app inside every archive is identical. Only the bundled Node runtime differs per
operating system and CPU, which is why you pick the archive that matches the target. Each
bundled Node binary is downloaded from `nodejs.org` and checked against its published
`SHASUMS256.txt` before it goes into a bundle.

## 2. Move it to the offline machine, then verify it

Copy the single archive that matches the target (USB stick, internal transfer, whatever
your environment allows). Before trusting it, confirm it arrived intact:

```bash
sha256sum -c SHA256SUMS.txt      # Linux
shasum -a 256 -c SHA256SUMS.txt  # macOS
```

On Windows: `certutil -hashfile <archive> SHA256` and compare against `SHA256SUMS.txt`.

## 3. Run it (no Node required, it is in the bundle)

**Linux and macOS:**

```bash
tar -xzf heaven-geointel-<version>-offline-<os>-<arch>.tar.gz
cd heaven-geointel-<version>-offline-<os>-<arch>
./run.sh
```

**Windows:** extract the `.zip`, then double click `run.cmd`, or from a terminal:

```
run.cmd
```

The launcher picks a free port starting at 3000, starts the server on the bundled Node,
and prints the address (for example `http://localhost:3000`). Open that in a browser.

Change the port or the bind address when you need to:

```bash
./run.sh 8080                   # a specific port
PORT=8080 ./run.sh              # same, through the environment
HOSTNAME=127.0.0.1 ./run.sh     # loopback only, no access from other devices
```

By default the app binds all interfaces so another device on the same local network can
reach it, matching the normal launcher and the Docker image. Set `HOSTNAME=127.0.0.1` to
keep it strictly on the machine itself.

## 4. Ollama for the AI analyst (offline)

The AI analyst is optional. When a local Ollama server is running, the app detects it and
the models it holds, and prefers it automatically because nothing then leaves the machine.
The default model the app suggests is `llama3.2`.

The app reaches Ollama at `http://127.0.0.1:11434`. If Ollama runs elsewhere (another
port, or another host on the same closed network), start the app with `OLLAMA_HOST` set:

```bash
OLLAMA_HOST=http://127.0.0.1:11434 ./run.sh
```

A model has to be present on the offline machine, and `ollama pull` needs internet, so use
one of these:

**Option A, pull before going offline (simplest).** On the machine, while it still has
internet:

```bash
ollama pull llama3.2
```

Then disconnect. The model stays on disk.

**Option B, transfer just one model from another machine.** On a machine that already has
the model, package exactly that model (its manifest and only the blobs it uses):

```bash
npm run pack:ollama-model -- llama3.2
# writes dist-offline/heaven-geointel-ollama-llama3.2-latest.tar.gz
# add --dry-run first to see what it will include
```

Copy that archive to the offline machine and unpack it into the Ollama model store:

```bash
mkdir -p "$HOME/.ollama/models"
tar -xzf heaven-geointel-ollama-llama3.2-latest.tar.gz -C "$HOME/.ollama/models"
ollama serve
```

If the model store lives somewhere other than `~/.ollama/models`, set `OLLAMA_MODELS` to
that path on both machines.

**Option C, copy the whole model store.** Copy the entire `~/.ollama/models` directory
(its `manifests/` and `blobs/`) from a machine that has the models to the same path on the
offline machine. This moves every model at once and is the bluntest option.

Once Ollama is serving a model, open the AI analyst panel in the app, press Check, and pick
the model. No key is needed for Ollama.

## 5. Configuration

Everything is optional. On first run the launcher copies `.env.example` to `.env.local`
next to `server.js`, which is the one file to edit. The settings most relevant offline:

- `PORT`, `HOSTNAME`: where the app listens (also settable as shown in section 3).
- `HV_DATA_DIR`: where cases, saved keys and the audit log are written. Defaults to a
  `.data` folder inside the bundle. Point it at a writable path if you extracted the
  bundle somewhere read only.
- `OLLAMA_HOST`: a non default Ollama address.
- `AUTH_PASSWORD`, `CASE_PASSWORD`, `ALLOWED_HOSTS`: access controls for when the app is
  reachable from other devices on the network. See `.env.example` and `SECURITY.md`.

The AI analyst cloud providers (OpenAI, Anthropic, Gemini and so on) are the one feature
that would transmit data off the machine, and they need both a key and internet, so they
do not apply to an air-gapped deployment. Leave them unset and use Ollama.

## 6. Troubleshooting

- **A live lookup says "unreachable".** Expected offline. DNS, breach APIs, the username
  sweep and other live sources need the internet. The offline modes (file, crypto, AI,
  bundled intel) still work.
- **Port already in use.** The launcher moves to the next free port automatically. To force
  one, pass it: `./run.sh 8090`.
- **"Bundled Node runtime not found".** The archive does not match the machine. Use the one
  for the right operating system and CPU (section 1 table), and make sure it extracted
  fully.
- **Another device on the LAN cannot reach it.** The server is almost certainly fine. The
  block is the network (different Wi-Fi, guest network, or router client isolation). The
  normal launcher has a diagnostic: `bash scripts/start.sh --doctor` from a source checkout.
- **Ollama not detected.** Confirm `ollama serve` is running and that a model is installed
  (`ollama list`). If Ollama is not on the default address, start the app with `OLLAMA_HOST`.
- **Cannot write cases or keys.** The bundle was extracted somewhere read only. Set
  `HV_DATA_DIR` to a writable directory.

## 7. A note on cross platform testing

The app code in every bundle is the same portable JavaScript, verified to carry no platform
specific binaries, so one build runs on Linux, macOS and Windows. The Linux and Windows
bundles are assembled and checksummed on the build machine; they are boot tested on macOS
during development. Only the bundled Node runtime differs per target, and each one is the
official binary from `nodejs.org`, checksum verified at pack time.
