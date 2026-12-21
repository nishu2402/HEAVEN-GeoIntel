// HEAVEN-GeoIntel offline launcher (runs under the bundled Node runtime).
//
// This file is copied verbatim into every offline bundle by
// scripts/pack-offline.mjs and lives next to server.js. run.sh and run.cmd do
// nothing but hand this script to the bundled node, so all of the launch logic
// is here, in one CommonJS file that behaves the same on Linux, macOS and
// Windows. It is .cjs on purpose: the standalone bundle's package.json carries
// "type":"module", and keeping this as CommonJS means it runs the same way no
// matter which Node version is bundled.
//
// What it does: pick a free port, seed .env.local on first run, print the URL,
// start the standalone server, and open a browser once the server answers.

"use strict";

const { spawn } = require("node:child_process");
const net = require("node:net");
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");

const DIR = __dirname;
process.chdir(DIR);

const serverEntry = path.join(DIR, "server.js");
if (!fs.existsSync(serverEntry)) {
  console.error("[x] server.js not found next to this launcher. The bundle looks incomplete.");
  process.exit(1);
}

// First run only: copy the documented defaults to .env.local so a user has one
// obvious file to edit. Every key is optional, so this is pure convenience and
// never required for the app to start. Mirrors scripts/start.sh.
try {
  const envLocal = path.join(DIR, ".env.local");
  const envExample = path.join(DIR, ".env.example");
  if (!fs.existsSync(envLocal) && fs.existsSync(envExample)) {
    fs.copyFileSync(envExample, envLocal);
  }
} catch {
  // A read-only extract is fine; the app does not need .env.local to run.
}

// 0.0.0.0 so both this machine and another device on the same LAN can reach it,
// which matches scripts/start.sh and the Docker image. Set HOSTNAME=127.0.0.1
// to keep it strictly loopback.
const host = process.env.HOSTNAME && process.env.HOSTNAME.trim() ? process.env.HOSTNAME.trim() : "0.0.0.0";
const wanted = Number(process.env.PORT || process.argv[2]) || 3000;

/** Find the first free TCP port at or above `start`, falling back to `start`. */
function freePort(start) {
  return new Promise((resolve) => {
    let p = start;
    let tries = 0;
    const probe = () => {
      if (tries++ > 200) {
        resolve(start);
        return;
      }
      const s = net.createServer();
      s.once("error", () => {
        s.close();
        p += 1;
        probe();
      });
      s.once("listening", () => s.close(() => resolve(p)));
      s.listen(p, host);
    };
    probe();
  });
}

/** Best effort: open the default browser. Silent, and skipped when not a TTY. */
function openBrowser(url) {
  if (process.env.HV_NO_OPEN || process.env.NO_OPEN || process.env.BROWSER === "none") return;
  if (!process.stdout.isTTY) return;
  try {
    const plat = process.platform;
    const [cmd, args] =
      plat === "darwin" ? ["open", [url]] :
      plat === "win32" ? ["cmd", ["/c", "start", "", url]] :
      ["xdg-open", [url]];
    const child = spawn(cmd, args, { stdio: "ignore", detached: true });
    child.on("error", () => {});
    child.unref();
  } catch {
    // No opener available (headless box). The URL is printed below anyway.
  }
}

(async () => {
  const port = await freePort(wanted);
  const shownHost = host === "0.0.0.0" || host === "::" ? "localhost" : host;
  const url = `http://${shownHost}:${port}`;

  const env = {
    ...process.env,
    NODE_ENV: "production",
    NEXT_TELEMETRY_DISABLED: "1",
    PORT: String(port),
    HOSTNAME: host,
  };

  console.log("");
  console.log("  HEAVEN-GeoIntel (offline) is starting...");
  console.log(`  Open:  ${url}`);
  console.log("  Press Ctrl-C to stop.");
  console.log("");

  // process.execPath is the bundled node (this script was launched by it), so
  // the child server also runs on the bundled runtime, never a system Node.
  const child = spawn(process.execPath, [serverEntry], { stdio: "inherit", env, cwd: DIR });

  // Poll until the server answers, then open the browser once.
  (function waitReady(attempts) {
    if (attempts <= 0) return;
    const req = http.get(`${url}/api/health`, (res) => {
      res.resume();
      openBrowser(url);
    });
    req.on("error", () => setTimeout(() => waitReady(attempts - 1), 500));
    req.setTimeout(1500, () => req.destroy());
  })(120);

  const forward = (sig) => () => {
    try {
      child.kill(sig);
    } catch {
      // already gone
    }
  };
  process.on("SIGINT", forward("SIGINT"));
  process.on("SIGTERM", forward("SIGTERM"));
  child.on("exit", (code, signal) => process.exit(signal ? 1 : code ?? 0));
})();
