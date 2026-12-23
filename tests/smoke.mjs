import { chromium } from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs/promises";

const browser = await chromium.launch({
  headless: true,
  args: [
    "--enable-webgl",
    "--ignore-gpu-blocklist",
    "--use-gl=angle",
    "--use-angle=swiftshader",
  ],
});

const failures = [];
const snapshots = [];
async function watch(page, label) {
  page.on("pageerror", (e) => failures.push(label + " pageerror: " + e.message));
  page.on("console", (msg) => {
    if (msg.type() === "error") failures.push(label + " console: " + msg.text());
  });
}

try {
  const desktop = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await watch(desktop, "desktop");
  await desktop.goto("http://127.0.0.1:4173/index.html", { waitUntil: "commit", timeout: 60000 });
  await desktop.locator("#canvasHost canvas").waitFor({ timeout: 30000 });
  await desktop.locator("#loading").waitFor({ state: "hidden", timeout: 60000 });
  await desktop.waitForFunction(() => {
    const c = document.querySelector("#canvasHost canvas");
    return c && c.width > 0 && c.height > 0;
  }, { timeout: 30000 });
  await desktop.waitForFunction(() => {
    const status = document.querySelector("#assetStatus")?.textContent || "";
    return status.includes("36 готовы");
  }, { timeout: 60000 });
  const desktopAssetStatus = await desktop.locator("#assetStatus").textContent();
  assert.ok(!desktopAssetStatus.includes("ошибок"), "At least one desktop GLB asset failed: " + desktopAssetStatus);
  snapshots.push({ viewport: "desktop", assetStatus: desktopAssetStatus });
  await desktop.locator('[data-mode="walk"]').click();
  assert.equal(await desktop.locator("#roomJump").inputValue(), "entry");
  await desktop.screenshot({ path: "artifacts/desktop-entry-walk.png" });
  const walkUi = await desktop.evaluate(() => {
    const room = document.querySelector("#roomJump");
    const walk = document.querySelector('[data-mode="walk"]');
    return {
      roomExists: !!room,
      roomHidden: room?.hidden ?? null,
      roomDisplay: room ? getComputedStyle(room).display : null,
      walkActive: walk?.classList.contains("active") ?? false,
    };
  });
  snapshots.push({ viewport: "desktop-walk-ui", ...walkUi });
  await desktop.screenshot({ path: "artifacts/desktop-walk-ui.png" });
  await assertVisible(desktop, "#roomJump");
  await desktop.locator("#roomJump").selectOption("living");
  assert.equal(await desktop.locator("#roomJump").inputValue(), "living");
  await desktop.screenshot({ path: "artifacts/desktop-walk.png" });
  await desktop.close(); // Free WebGL and network resources before opening the mobile viewport.

  const mobile = await browser.newPage({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
  });
  await watch(mobile, "mobile");
  await mobile.goto("http://127.0.0.1:4173/index.html", { waitUntil: "commit", timeout: 60000 });
  await mobile.locator("#canvasHost canvas").waitFor({ timeout: 30000 });
  await mobile.locator("#loading").waitFor({ state: "hidden", timeout: 60000 });
  await mobile.waitForFunction(() => {
    const c = document.querySelector("#canvasHost canvas");
    return c && c.width > 0 && c.height > 0;
  }, { timeout: 30000 });
  await mobile.locator("#openLeft").click();
  await mobile.locator("#left.open").waitFor({ timeout: 5000 });
  await mobile.locator('[data-level="1"]').click();
  await mobile.locator("#openLeft").click();
  await mobile.locator('[data-mode="walk"]').click();
  await assertVisible(mobile, "#roomJump");
  await mobile.locator("#roomJump").selectOption("myOffice");
  assert.equal(await mobile.locator("#roomJump").inputValue(), "myOffice");
  const forward = mobile.locator('[data-move="forward"]');
  await forward.tap();
  await mobile.waitForTimeout(350);
  await mobile.screenshot({ path: "artifacts/mobile-walk.png" });
  snapshots.push({
    viewport: "mobile",
    roomJumpVisible: await mobile.locator("#roomJump").isVisible(),
    dpadVisible: await mobile.locator("#mobilePad").isVisible(),
  });
  assert.equal(await mobile.locator("#mobilePad").isVisible(), true);

  if (failures.length) throw new Error(failures.join("\n"));
  await fs.writeFile("artifacts/smoke-report.json", JSON.stringify({ ok: true, snapshots }, null, 2));
  console.log(JSON.stringify({ ok: true, snapshots }, null, 2));
} catch (error) {
  await fs.mkdir("artifacts", { recursive: true });
  await fs.writeFile("artifacts/smoke-report.json", JSON.stringify({ ok: false, snapshots, failures, error: String(error) }, null, 2));
  console.error(JSON.stringify({ snapshots, failures, error: String(error) }, null, 2));
  throw error;
} finally {
  await browser.close();
}

async function assertVisible(page, selector) {
  await page.waitForFunction((sel) => {
    const el = document.querySelector(sel);
    return !!el && !el.hidden && getComputedStyle(el).display !== "none";
  }, selector, { timeout: 5000 });
}
