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
    await page.addInitScript(() => {
      window.cls = 0;
      new PerformanceObserver((l) =>
        l.getEntries().forEach((e) => {
          if (!e.hadRecentInput) window.cls += e.value;
        }),
      ).observe({ type: "layout-shift" });
      window.audioStarts = 0;
      window.AudioContext = class extends AudioContext {
        constructor() {
          super();
          window.audioStarts++;
        }
      };
    });
    await page.goto(url);
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: "build/" + width + ".png" });
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    const metrics = await page.evaluate(
      () =>
        new Promise((resolve) => {
          let start,
            count = 0,
            max = 0,
            prev;
          requestAnimationFrame(function frame(t) {
            start ??= t;
            prev ??= t;
            max = Math.max(max, t - prev);
            prev = t;
            if (t - start < 2500) {
              count++;
              requestAnimationFrame(frame);
            } else
              resolve({
                fps: (count * 1000) / (t - start),
                max,
                cls: window.cls,
              });
          });
        }),
    );
    console.log(width, metrics);
    assert.ok(metrics.fps >= 55);
    assert.equal(metrics.cls, 0);
    await page.locator("[name=size]").press("ArrowRight");
    await page.waitForTimeout(100);
    assert.equal(
      (await page.locator("#santa-roam div").first().boundingBox()).width,
      120,
    );
    assert.equal(await page.evaluate(() => window.audioStarts), 0);
    await page.locator("[name=sound]").check();
    await page.locator("[name=sleighInterval]").uncheck();
    await page.locator("[name=speed]").press("ArrowLeft");
    await page.evaluate(() => {
      window.saved = document.querySelector("#santa-roam");
      window.api = SantaRoam;
    });
    for (let i = 0; i < 3; i++)
      await page.addScriptTag({ url: url + "/santa-roam.js?hmr=" + i });
    assert.ok(
      await page.evaluate(
        () =>
          window.api === SantaRoam &&
          document.querySelector("#santa-roam") === window.saved,
      ),
    );
    assert.equal(await page.locator("#santa-roam").count(), 1);
    await page.locator(".controls select").selectOption("peek");
    await page.waitForTimeout(400);
    await page.locator("#surprise").click();
    await page.waitForTimeout(250);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.waitForTimeout(100);
    assert.equal(await page.evaluate(() => SantaRoam.trigger("sleigh")), false);
    assert.equal(await page.locator("#santa-roam").count(), 1);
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
