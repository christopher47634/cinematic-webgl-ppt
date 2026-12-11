#!/usr/bin/env node
/**
 * export-video.mjs — Zero-dependency deterministic WebGL-PPT -> 1080p MP4 Video Exporter
 * for Cinematic WebGL PPT single-file HTML decks.
 *
 * Uses Headless Chrome CDP frame-by-frame deterministic stepping (window.__deck.step(0))
 * piped directly into ffmpeg (auto-detected from PATH, Homebrew, or ~/.hermes/tools) so
 * every GLSL transition, 3D particle swarm, and beat renders at rock-solid 30/60fps with
 * ZERO dropped frames and ZERO temporary PNG clutter.
 *
 * Usage:
 *   node export-video.mjs <path/to/deck.html> <out.mp4> [options]
 *
 * Options:
 *   --fps <30|60|20|15>   Output framerate (default: 30; divisor of 60 for exact 1/60s stepping)
 *   --width <px>          Viewport width (default: 1920)
 *   --height <px>         Viewport height (default: 1080)
 *   --lang <zh|en>        Presentation language (default: zh)
 *   --start <1-based>     Start scene index (default: 1)
 *   --end <1-based>       End scene index inclusive (default: last scene)
 *   --hold-scale <float>  Scale factor for beat hold pauses (default: 1.0)
 *   --max-sec <float>     Safety cap on total video duration in seconds (default: 240)
 *   --show-hud            Keep bottom director bar & progress bar visible (hidden by default)
 */
import { spawn, spawnSync } from "node:child_process";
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

function findFfmpeg() {
  const candidates = [
    "ffmpeg",
    "/opt/homebrew/bin/ffmpeg",
    "/usr/local/bin/ffmpeg",
    "/usr/bin/ffmpeg"
  ];
  const hermesTools = path.join(os.homedir(), ".hermes", "tools");
  if (fs.existsSync(hermesTools)) {
    for (const entry of fs.readdirSync(hermesTools)) {
      if (entry.startsWith("ffmpeg")) {
        candidates.push(path.join(hermesTools, entry, "ffmpeg"));
      }
    }
  }
  for (const bin of candidates) {
    const chk = spawnSync(bin, ["-version"], { stdio: "ignore" });
    if (chk.status === 0) return bin;
  }
  throw new Error("ffmpeg not found. Install via `brew install ffmpeg` or place ffmpeg in PATH.");
}

function parseArgs(argv) {
  const pos = [];
  const opts = {
    fps: 30,
    width: 1920,
    height: 1080,
    lang: "zh",
    start: 1,
    end: 0,
    holdScale: 1.0,
    maxSec: 240,
    showHud: false
  };
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--fps") opts.fps = Math.max(10, Math.min(60, parseInt(argv[++i], 10) || 30));
    else if (a === "--width") opts.width = parseInt(argv[++i], 10) || 1920;
    else if (a === "--height") opts.height = parseInt(argv[++i], 10) || 1080;
    else if (a === "--lang") opts.lang = argv[++i] === "en" ? "en" : "zh";
    else if (a === "--start") opts.start = Math.max(1, parseInt(argv[++i], 10) || 1);
    else if (a === "--end") opts.end = Math.max(0, parseInt(argv[++i], 10) || 0);
    else if (a === "--hold-scale") opts.holdScale = Math.max(0.05, parseFloat(argv[++i]) || 1.0);
    else if (a === "--max-sec") opts.maxSec = Math.max(1, parseFloat(argv[++i]) || 240);
    else if (a === "--show-hud") opts.showHud = true;
    else pos.push(a);
  }
  return { htmlArg: pos[0], outArg: pos[1], opts };
}

async function main() {
  const { htmlArg, outArg, opts } = parseArgs(process.argv);
  if (!htmlArg || !outArg) {
    console.error("Usage: node export-video.mjs <deck.html> <out.mp4> [--fps 30] [--start 1] [--end 10] [--hold-scale 1.0] [--lang zh|en]");
    process.exit(1);
  }
  const htmlPath = path.resolve(htmlArg);
  const outPath = path.resolve(outArg);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });

  const browserBin = findBrowser();
  const ffmpegBin = findFfmpeg();
  const substeps = Math.max(1, Math.round(60 / opts.fps));
  const effFps = 60 / substeps;
  const maxFrames = Math.ceil(opts.maxSec * effFps);

  console.log(`[export-video] Browser: ${browserBin}`);
  console.log(`[export-video] FFmpeg : ${ffmpegBin}`);
  console.log(`[export-video] Spec   : ${opts.width}x${opts.height} @ ${effFps}fps (substeps=${substeps}), lang=${opts.lang}, holdScale=${opts.holdScale}`);

  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), "cwgl-vid-"));
  const proc = spawn(browserBin, [
    "--headless=new",
    "--remote-debugging-port=0",
    `--user-data-dir=${userDataDir}`,
    `--window-size=${opts.width},${opts.height}`,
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

  let ff = null;
  let ffExit = null;

  try {
    await send("Page.enable");
    await send("Runtime.enable");
    await send("Emulation.setDeviceMetricsOverride", {
      width: opts.width,
      height: opts.height,
      deviceScaleFactor: 1,
      mobile: false
    });

    const fileUrl = `file://${encodeURI(htmlPath).replace(/%2F/g, "/")}?headless=1&lang=${opts.lang}`;
    await send("Page.navigate", { url: fileUrl });

    // CWGL_READY_TIMEOUT_MS: raise for slow software-GL machines
    const readyDeadline = Date.now() + (parseInt(process.env.CWGL_READY_TIMEOUT_MS, 10) || 30000);
    while (Date.now() < readyDeadline) {
      const ok = await evalJS("Boolean(window.ready && window.__deck)");
      if (ok) break;
      await new Promise((r) => setTimeout(r, 150));
    }

    const boot = await evalJS("({ ready: Boolean(window.ready && window.__deck), three: window.THREE ? window.THREE.REVISION : null, remote: [...document.scripts].map((s) => s.src).filter((u) => /^https?:/.test(u)) })");
    console.log(boot.remote.length
      ? `[export-video] Deck loads scripts from the network (needs internet only while it boots): ${boot.remote.join(", ")}`
      : "[export-video] Deck is self-contained (no network scripts).");
    if (!boot.three) {
      throw new Error("Three.js did not load. CDN decks need internet; for offline export, bundle with a local `npm install three@0.160.0` copy (scripts/bundle-offline.py).");
    }
    if (!boot.ready) {
      throw new Error("Deck did not reach window.ready state (set CWGL_READY_TIMEOUT_MS to wait longer).");
    }

    const totalScenes = await evalJS("window.__deck.scenes.length");
    const startIdx = Math.min(totalScenes - 1, Math.max(0, opts.start - 1));
    const endIdx = opts.end > 0 ? Math.min(totalScenes - 1, Math.max(startIdx, opts.end - 1)) : totalScenes - 1;

    await evalJS(`(() => {
      const d = window.__deck;
      if (${opts.holdScale} !== 1.0) {
        d.scenes.forEach(sc => sc.beats.forEach(b => { if (b.hold) b.hold = +(b.hold * ${opts.holdScale}).toFixed(2); }));
      }
      if (!${opts.showHud}) {
        const style = document.createElement("style");
        style.textContent = "#director-bar, #beat-prog, .toast { display: none !important; }";
        document.head.appendChild(style);
      }
      d.goTo(${startIdx}, 0, { instant: true });
      d.setAutoplay(true);
      d.step(0);
    })()`);

    ff = spawn(ffmpegBin, [
      "-y",
      "-f", "image2pipe",
      "-vcodec", "png",
      "-framerate", String(effFps),
      "-i", "-",
      "-c:v", "libx264",
      "-pix_fmt", "yuv420p",
      "-crf", "18",
      "-preset", "medium",
      "-movflags", "+faststart",
      outPath
    ], { stdio: ["pipe", "ignore", "pipe"] });

    let ffErr = "";
    ff.stderr.on("data", (d) => { ffErr += d.toString(); });
    ffExit = new Promise((resolve, reject) => {
      ff.on("exit", (code) => (code === 0 ? resolve() : reject(new Error(`ffmpeg exited ${code}:\n${ffErr.slice(-800)}`))));
    });

    const tStart = Date.now();
    let frameCount = 0;
    for (let f = 0; f < maxFrames; f++) {
      const shot = await send("Page.captureScreenshot", { format: "png" });
      const buf = Buffer.from(shot.data, "base64");
      if (!ff.stdin.write(buf)) {
        await new Promise((r) => ff.stdin.once("drain", r));
      }
      frameCount++;

      const state = await evalJS(`new Promise(r => {
        const d = window.__deck;
        for (let k = 0; k < ${substeps}; k++) d.step(0);
        requestAnimationFrame(() => r({
          sceneIdx: d.sceneIdx,
          beatIdx: d.beatIdx,
          autoplay: d.autoplay
        }));
      })`);

      if (frameCount % Math.round(effFps * 2) === 0) {
        const elapsed = ((Date.now() - tStart) / 1000).toFixed(1);
        console.log(`[export-video] frame ${frameCount} (${(frameCount / effFps).toFixed(1)}s video) | scene ${state.sceneIdx + 1}/${totalScenes} beat ${state.beatIdx + 1} | wall ${elapsed}s`);
      }

      if (!state.autoplay || state.sceneIdx > endIdx) {
        break;
      }
    }

    ff.stdin.end();
    await ffExit;

    const stat = fs.statSync(outPath);
    console.log(`[export-video] DONE -> ${outPath} (${(stat.size / 1024 / 1024).toFixed(2)} MB, ${frameCount} frames, ${(frameCount / effFps).toFixed(2)}s @ ${effFps}fps, errors=${errors.length})`);
    if (errors.length > 0) {
      console.error("[export-video] Warnings/Errors:\n" + errors.join("\n"));
    }
  } finally {
    try { if (ff && !ff.killed) ff.stdin.end(); } catch {}
    try { ws.close(); } catch {}
    proc.kill("SIGTERM");
    await new Promise((r) => proc.once("exit", r));
    try { fs.rmSync(userDataDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 120 }); } catch {}
  }
}

main().catch((err) => {
  console.error("[export-video] FAILED:", err);
  process.exit(1);
});
