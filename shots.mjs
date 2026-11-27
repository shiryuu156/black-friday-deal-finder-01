// Takes DealHound's screenshots with headless Chromium and converts them to
// JPEGs inside the gate's caps (each at most 256 KiB, long side at most 1280,
// short side at least 360). Reads shots.json for the views. Run from the
// repository root: `node shots.mjs`. Serves app/ on a scratch port, shoots,
// then stops the server. Screenshots are real renders of the site's own code.

import { spawn, execFile } from "node:child_process";
import { readFileSync, existsSync, unlinkSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const here = fileURLToPath(new URL(".", import.meta.url));
const CHROME = `${process.env.HOME}/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome`;
const PORT = 8123;
const shots = JSON.parse(readFileSync(join(here, "shots.json"), "utf8"));

const run = (cmd, args) =>
  new Promise((resolve, reject) => {
    execFile(cmd, args, { timeout: 120000 }, (err, stdout, stderr) => {
      if (err) reject(new Error(`${cmd} failed: ${stderr || err.message}`));
      else resolve(stdout);
    });
  });

const convert = async (png, jpg, quality) => {
  const script = [
    "from PIL import Image",
    `im = Image.open(${JSON.stringify(png)}).convert('RGB')`,
    `im.save(${JSON.stringify(jpg)}, 'JPEG', quality=${quality})`,
  ].join("\n");
  await run("python3", ["-c", script]);
};

const server = spawn(process.execPath, ["serve.ts", "--port", String(PORT)], {
  cwd: here,
  stdio: "ignore",
});

const waitForServer = async () => {
  for (let i = 0; i < 50; i++) {
    try {
      await run("node", ["-e", `fetch('http://localhost:${PORT}/').then(r=>{if(!r.ok)process.exit(1)})`]);
      return;
    } catch {
      await new Promise((r) => setTimeout(r, 200));
    }
  }
  throw new Error("server did not come up");
};

try {
  await waitForServer();
  for (const shot of shots) {
    const { width, height } = shot.viewport;
    const png = join(here, "screenshots", shot.file.replace(/\.jpe?g$/i, ".png"));
    const jpg = join(here, "screenshots", shot.file);
    const url = `http://localhost:${PORT}/${shot.path}`;
    await run(CHROME, [
      "--headless=new",
      "--disable-gpu",
      "--no-sandbox",
      "--hide-scrollbars",
      "--force-device-scale-factor=1",
      `--window-size=${width},${height}`,
      `--screenshot=${png}`,
      "--virtual-time-budget=9000",
      url,
    ]);
    let quality = 82;
    await convert(png, jpg, quality);
    const { size } = await import("node:fs").then((fs) => fs.statSync(jpg));
    if (size > 262144) {
      quality = 68;
      await convert(png, jpg, quality);
    }
    const finalSize = (await import("node:fs")).statSync(jpg).size;
    const dims = await run("python3", [
      "-c",
      `from PIL import Image; im=Image.open(${JSON.stringify(jpg)}); print(f"{im.width}x{im.height}")`,
    ]);
    console.log(`${shot.file}: ${dims.trim()}, ${finalSize} bytes (q${quality})`);
    unlinkSync(png);
  }
  console.log("shots done");
} finally {
  server.kill();
}
