#!/usr/bin/env node
/**
 * verify-deck.mjs — Zero-dependency Headless Chrome CDP verifier & screenshotter
 * for Cinematic WebGL PPT single-file HTML decks (requires Node.js 22+ native WebSocket).
 *
 * Usage:
 *   node verify-deck.mjs <path/to/deck.html> <out-dir>
 */
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";

const CHROME_PATHS = [
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
  "/Applications/Chromium.app/Contents/MacOS/Chromium"
];

function findBrowser() {
  const envPath = process.env.CWGL_BROWSER;
  if (envPath && fs.existsSync(envPath)) return envPath;
  for (const p of CHROME_PATHS) {
    if (fs.existsSync(p)) return p;
  }
  throw new Error("No Chromium browser found in /Applications. Set CWGL_BROWSER to a Chrome/Edge/Chromium executable path.");
}

async function main() {
  const htmlArg = process.argv[2];
  const outDir = path.resolve(process.argv[3] || "/tmp/cinematic-deck-shots");
  if (!htmlArg) {
    console.error("Usage: node verify-deck.mjs <deck.html> [out-dir]");
    process.exit(1);
  }
  const htmlPath = path.resolve(htmlArg);
  fs.mkdirSync(outDir, { recursive: true });

  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), "cwgl-cdp-"));
  const browserBin = findBrowser();

  const proc = spawn(browserBin, [
    "--headless=new",
    "--remote-debugging-port=0",
    `--user-data-dir=${userDataDir}`,
    "--window-size=1920,1080",
    "--hide-scrollbars",
    "--mute-audio",
    "--enable-webgl",
    "--ignore-gpu-blocklist",
    "--use-angle=metal",
    "about:blank"
  ], { stdio: ["ignore", "pipe", "pipe"] });

  const wsUrl = await new Promise((resolve, reject) => {
    let stderr = "";
    const timer = setTimeout(() => reject(new Error("Timed out waiting for DevTools WS URL:\n" + stderr)), 15000);
    proc.stderr.on("data", (chunk) => {
      stderr += chunk.toString();
      const m = /DevTools listening on (ws:\/\/[^\s]+)/.exec(stderr);
      if (m) {
        clearTimeout(timer);
        resolve(m[1]);
      }
    });
    proc.on("exit", (code) => {
      clearTimeout(timer);
      reject(new Error(`Chrome exited early with code ${code}: ${stderr}`));
    });
  });

  // Fetch /json/new or existing page target
  const httpBase = wsUrl.replace(/^ws:/, "http:").replace(/\/devtools\/browser\/.*$/, "");
  const targets = await (await fetch(`${httpBase}/json/list`)).json();
  const pageTarget = targets.find((t) => t.type === "page");
  if (!pageTarget) throw new Error("No page target found");

  const ws = new WebSocket(pageTarget.webSocketDebuggerUrl);
  await new Promise((res, rej) => {
    ws.addEventListener("open", res, { once: true });
    ws.addEventListener("error", rej, { once: true });
  });

  let seq = 0;
  const pending = new Map();
  const errors = [];

  ws.addEventListener("message", (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) reject(new Error(JSON.stringify(msg.error)));
      else resolve(msg.result);
    } else if (msg.method === "Runtime.exceptionThrown") {
      errors.push(msg.params.exceptionDetails?.text || JSON.stringify(msg.params));
    } else if (msg.method === "Runtime.consoleAPICalled" && msg.params.type === "error") {
      const txt = (msg.params.args || []).map((a) => a.value || a.description || "").join(" ");
      errors.push(`console.error: ${txt}`);
    }
  });

  function send(method, params = {}) {
    const id = ++seq;
    ws.send(JSON.stringify({ id, method, params }));
    return new Promise((resolve, reject) => pending.set(id, { resolve, reject }));
  }

  async function evalJS(expression) {
    const res = await send("Runtime.evaluate", {
      expression,
      awaitPromise: true,
      returnByValue: true
    });
    if (res.exceptionDetails) {
      throw new Error(`Eval exception: ${res.exceptionDetails.text}`);
    }
    return res.result?.value;
  }

  try {
    await send("Page.enable");
    await send("Runtime.enable");
    await send("Emulation.setDeviceMetricsOverride", {
      width: 1920,
      height: 1080,
      deviceScaleFactor: 1,
      mobile: false
    });

    const fileUrl = `file://${encodeURI(htmlPath).replace(/%2F/g, "/")}?headless=1&thumbnails=1#dominoes`;
    await send("Page.navigate", { url: fileUrl });

    // Wait for window.ready === true (CWGL_READY_TIMEOUT_MS: raise for slow software-GL machines)
    const readyDeadline = Date.now() + (parseInt(process.env.CWGL_READY_TIMEOUT_MS, 10) || 30000);
    while (Date.now() < readyDeadline) {
      const ok = await evalJS("Boolean(window.ready && window.__deck)");
      if (ok) break;
      await new Promise((r) => setTimeout(r, 150));
    }

    const readyCheck = await evalJS("({ ready: !!window.ready, three: window.THREE ? window.THREE.REVISION : null, count: window.__deck ? window.__deck.scenes.length : 0, curHash: location.hash, curId: window.__deck ? window.__deck.scenes[window.__deck.sceneIdx].id : null })");
    const remoteScripts = await evalJS("[...document.scripts].map((s) => s.src).filter((u) => /^https?:/.test(u))");
    console.log("[verify-deck] Boot state:", readyCheck);
    console.log(remoteScripts.length
      ? `[verify-deck] Deck loads scripts from the network (not offline): ${remoteScripts.join(", ")}`
      : "[verify-deck] Deck is self-contained (no network scripts).");
    if (!readyCheck.three) {
      throw new Error("Three.js did not load. CDN decks need internet; for offline use, bundle with a local `npm install three@0.160.0` copy (scripts/bundle-offline.py).");
    }
    if (!readyCheck.ready || readyCheck.count === 0) {
      throw new Error("Deck did not reach window.ready state (set CWGL_READY_TIMEOUT_MS to wait longer).");
    }

    const sceneMeta = await evalJS("window.__deck.scenes.map((s, i) => ({ idx: i, id: s.id, beats: s.beats.length }))");
    const captured = [];

    // Capture key representative shots across all scenes
    for (const sm of sceneMeta) {
      if (sm.id === "excel" || sm.id === "prism" || sm.id === "aurora" || sm.id === "murmuration" || sm.id === "abyss") {
        await evalJS(`new Promise(r => { window.__deck.goTo(${sm.idx}, 0, { instant: true }); window.__deck.step(0.6); requestAnimationFrame(() => requestAnimationFrame(r)); })`);
        const b0Shot = await send("Page.captureScreenshot", { format: "png" });
        const b0File = path.join(outDir, `${String(sm.idx + 1).padStart(2, "0")}-${sm.id}-beat0.png`);
        fs.writeFileSync(b0File, Buffer.from(b0Shot.data, "base64"));
        captured.push(b0File);
      }
      if (sm.id === "dominoes" || sm.id === "excel") {
        const b = sm.id === "excel" ? 1 : 1;
        const tMid = sm.id === "excel" ? 1.85 : 9.2;
        await evalJS(`new Promise(r => { window.__deck.goTo(${sm.idx}, ${b}, { instant: true }); window.__deck.step(${tMid}); requestAnimationFrame(() => requestAnimationFrame(r)); })`);
        const midShot = await send("Page.captureScreenshot", { format: "png" });
        const midFile = path.join(outDir, `${String(sm.idx + 1).padStart(2, "0")}-${sm.id}-action.png`);
        fs.writeFileSync(midFile, Buffer.from(midShot.data, "base64"));
        captured.push(midFile);
      }

      const lastBeat = sm.beats - 1;
      await evalJS(`new Promise(r => { window.__deck.goTo(${sm.idx}, ${lastBeat}, { instant: true }); window.__deck.step(4.2); requestAnimationFrame(() => requestAnimationFrame(r)); })`);
      const shot = await send("Page.captureScreenshot", { format: "png" });
      const outFile = path.join(outDir, `${String(sm.idx + 1).padStart(2, "0")}-${sm.id}.png`);
      fs.writeFileSync(outFile, Buffer.from(shot.data, "base64"));
      captured.push(outFile);
    }

    // Also test Overview grid (O)
    await evalJS(`new Promise(r => { document.getElementById("btn-over").click(); window.__deck.step(0.2); requestAnimationFrame(() => requestAnimationFrame(r)); })`);
    const overShot = await send("Page.captureScreenshot", { format: "png" });
    const overFile = path.join(outDir, `99-overview-grid.png`);
    fs.writeFileSync(overFile, Buffer.from(overShot.data, "base64"));
    captured.push(overFile);

    console.log(`[verify-deck] Rendered ${captured.length} screenshots to ${outDir}`);
    if (errors.length > 0) {
      console.error("[verify-deck] Console / Runtime Errors detected:\n" + errors.join("\n"));
      process.exitCode = 2;
    } else {
      console.log("[verify-deck] PASS — 0 JS/WebGL errors across all scenes & beats!");
    }
  } finally {
    try { ws.close(); } catch {}
    proc.kill("SIGTERM");
    await new Promise((r) => proc.once("exit", r));
    try { fs.rmSync(userDataDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 120 }); } catch {}
  }
}

main().catch((err) => {
  console.error("[verify-deck] FAILED:", err);
  process.exit(1);
});
