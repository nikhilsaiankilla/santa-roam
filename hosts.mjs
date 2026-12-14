import "./build.mjs";
import next from "next";
import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const app = next({ dev: false });
await app.prepare();
const handle = app.getRequestHandler();
const layouts = {
  blog: '<main style="max-width:540px;margin:auto"><h1>Winter notes</h1><p>Snow on the trail.</p><img width="300" height="200" src="data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22/%3E"><h2>More</h2></main>',
  landing:
    '<nav>Home</nav><header style="padding:100px"><h1>Launch</h1><button>Join us</button></header><section style="display:flex"><aside>One</aside><aside>Two</aside></section>',
  dashboard:
    '<div style="display:grid;grid-template-columns:1fr 1fr;gap:20px;margin-top:120px">' +
    "<aside>Stats</aside>".repeat(8) +
    "</div>",
  docs:
    '<aside style="position:fixed;top:80px">Menu</aside><main style="margin-left:230px"><h1>Docs</h1>' +
    "<h2>Section</h2><p>Text</p>".repeat(15) +
    "</main>",
  blank: '<script defer src="/santa-roam.js"></script>',
};
const server = createServer((req, res) => {
  if (req.url === "/santa-roam.js") {
    res.setHeader("Content-Type", "application/javascript");
    return res.end(readFileSync("dist/santa-roam.js"));
  }
  const html = layouts[req.url.slice(1)];
  if (!html) return handle(req, res);
  res.setHeader("Content-Type", "text/html");
  res.end(
    '<!doctype html><link rel="icon" href="data:,"><style>body{min-height:180vh}aside{width:200px;height:110px;border:1px solid}</style><body>' +
      html,
  );
});
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const url = "http://127.0.0.1:" + server.address().port;
const browser = await chromium.launch({ channel: "chrome" });
try {
  for (const name of [...Object.keys(layouts), "Next.js"]) {
    const page = await browser.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(String(e)));
    page.on("console", (e) => {
      if (e.type() === "error") errors.push(e.text());
    });
    await page.addInitScript(() => {
      window.cls = 0;
      new PerformanceObserver((l) =>
        l.getEntries().forEach((e) => (window.cls += e.value)),
      ).observe({ type: "layout-shift" });
    });
    await page.goto(url + "/" + (name === "Next.js" ? "" : name), {
      waitUntil: "networkidle",
    });
    if (name !== "blank")
      await page.addScriptTag({ url: url + "/santa-roam.js" });
    await page.evaluate(() => {
      SantaRoam.debug = true;
      SantaRoam.setConfig({ size: 3, speed: 2 });
    });
    await page.waitForTimeout(300);
    assert.equal(
      (await page.locator("#santa-roam div").first().boundingBox()).width,
      72,
    );
    await page.evaluate(() => scrollBy(0, 150));
    await page.waitForTimeout(300);
    await page.evaluate(() => {
      SantaRoam.stop();
      if (document.querySelector("#santa-roam")) throw Error("stop");
      SantaRoam.start();
      SantaRoam.start();
    });
    assert.equal(await page.locator("#santa-roam").count(), 1);
    const cls = await page.evaluate(() => window.cls);
    console.log(name, { cls, errors });
    assert.deepEqual(errors, []);
    assert.equal(cls, 0);
    await page.close();
  }
} finally {
  await browser.close();
  server.close();
  await app.close();
}
