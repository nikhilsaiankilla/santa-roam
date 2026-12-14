import { preview } from "vite";
import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const server = await preview({
  root: "demo",
  preview: { host: "127.0.0.1", port: 4192, strictPort: true },
});
const browser = await chromium.launch({ channel: "chrome" });
try {
  for (const width of [1100, 390]) {
    const page = await browser.newPage({ viewport: { width, height: 740 } });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (e) => {
      if (e.type() === "error") errors.push(e.text());
    });
    await page.addInitScript(() => {
      const queue = new Map();
      let id = 0,
        t = 0;
      window.requestAnimationFrame = (fn) => {
        queue.set(++id, fn);
        return id;
      };
      window.cancelAnimationFrame = (i) => queue.delete(i);
      window.advance = (seconds) => {
        while (t < seconds * 1000) {
          const callbacks = [...queue.values()];
          queue.clear();
          t += 1000 / 60;
          callbacks.forEach((f) => f(t));
        }
      };
      window.cues = [];
      window.addEventListener("load", () => {
        const api = window.SantaRoam,
          trigger = api.trigger;
        api.trigger = (name) => {
          const ok = trigger(name);
          window.cues.push([name, ok]);
          return ok;
        };
      });
    });
    await page.goto("http://127.0.0.1:4192/?showcase=1");
    await page.evaluate(() => document.fonts.ready);
    for (const t of [2.9, 5.95, 9, 14, 19, 23, 27, 30.2]) {
      const info = await page.evaluate((t) => {
        window.advance(t);
        const root = document.querySelector("#santa-roam").shadowRoot;
        const actor = root.querySelector("div");
        return {
          hidden: actor.hidden,
          golden: !!root.querySelector("[data-golden]"),
          gifts: root.querySelectorAll("div").length - 1,
        };
      }, t);
      console.log(width, t, info);
      await page.screenshot({ path: "build/show-" + width + "-" + t + ".png" });
      if (t === 23) assert.ok(info.golden);
      if (t === 27) assert.ok(info.hidden);
      if (t === 30.2) assert.ok(!info.hidden);
    }
    const cues = await page.evaluate(() => window.cues);
    console.log(cues);
    assert.ok(cues.every(([, ok]) => ok) && cues.length >= 8);
    assert.deepEqual(errors, []);
    await page.close();
  }
} finally {
  await browser.close();
  await server.close();
}
