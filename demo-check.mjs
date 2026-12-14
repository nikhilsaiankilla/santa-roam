import { preview } from "vite";
import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import lighthouse from "lighthouse";
const server = await preview({
  root: "demo",
  preview: { host: "127.0.0.1", port: 4187, strictPort: true },
});
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--remote-debugging-port=9347"],
});
const url = "http://127.0.0.1:4187";
try {
  for (const width of [1366, 390]) {
    const page = await browser.newPage({ viewport: { width, height: 850 } });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (e) => {
      if (e.type() === "error") errors.push(e.text());
    });
    await page.goto(url);
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: "build/" + width + ".png" });
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    await page.locator("[name=size]").press("ArrowRight");
    await page.waitForTimeout(100);
    assert.equal(
      (await page.locator("#santa-roam div").first().boundingBox()).width,
      120,
    );
    await page.locator("[name=sound]").check();
    await page.locator("[name=sleighInterval]").uncheck();
    await page.locator("[name=speed]").press("ArrowLeft");
    assert.deepEqual(errors, []);
    await page.close();
  }
  const { lhr } = await lighthouse(url, {
    port: 9347,
    onlyCategories: ["performance"],
    logLevel: "error",
  });
  console.log(
    "Performance",
    lhr.categories.performance.score,
    "CLS",
    lhr.audits["cumulative-layout-shift"].numericValue,
  );
  assert.ok(lhr.categories.performance.score >= 0.9);
} finally {
  await browser.close();
  await server.close();
}
