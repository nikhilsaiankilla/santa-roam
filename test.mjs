import "./build.mjs";
import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({ viewport: { width: 900, height: 640 } });
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (e) => {
    if (e.type() === "error") errors.push(e.text());
  });
  await page.setContent('<button onclick="this.textContent=42">Click</button>');
  async function inject(attrs = {}) {
    const content = (await import("node:fs")).readFileSync(
      "dist/santa-roam.js",
      "utf8",
    );
    await page.evaluate(
      ({ attrs, content }) => {
        const s = document.createElement("script");
        Object.assign(s.dataset, attrs);
        s.text = content;
        document.body.append(s);
      },
      { attrs, content },
    );
  }
  await inject({ start: "left" });
  await page.evaluate(
    () => (window.original = document.querySelector("#santa-roam")),
  );
  await inject();
  await page.evaluate(() => SantaRoam.start());
  assert.ok(
    await page.evaluate(
      () =>
        window.original === document.querySelector("#santa-roam") &&
        document.querySelectorAll("#santa-roam").length === 1,
    ),
  );
  await page.evaluate(() => SantaRoam.destroy());
  assert.equal(await page.locator("#santa-roam").count(), 0);
  await inject({ start: "left" });
  const actor = page.locator("#santa-roam").locator("div").first();
  await page.click("button");
  assert.equal(await page.textContent("button"), "42");
  const a = await actor.boundingBox();
  const fps = await page.evaluate(
    () =>
      new Promise((resolve) => {
        let n = 0,
          start = performance.now();
        requestAnimationFrame(function frame(t) {
          n++;
          if (t - start < 1100) requestAnimationFrame(frame);
          else resolve((n * 1000) / (t - start));
        });
      }),
  );
  console.log("fps", fps);
  assert.ok((await actor.boundingBox()).x > a.x + 40);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.waitForTimeout(80);
  assert.equal((await actor.boundingBox()).x, 804);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.evaluate(() => {
    window.shifts = 0;
    new PerformanceObserver((l) =>
      l.getEntries().forEach((e) => (window.shifts += e.value)),
    ).observe({ type: "layout-shift" });
    Math.random = () => 0.3;
    document.body.style.height = "2000px";
    document.body.insertAdjacentHTML(
      "beforeend",
      '<article data-santa-land style="position:absolute;top:400px;width:500px;height:150px"></article><div data-santa-ignore><h1>Ignore</h1></div>',
    );
    window.tick = async (n) => {
      for (let i = 0; i < n; i++) {
        const f = window.pending;
        window.now += 1000 / 60;
        f(window.now);
      }
    };
    window.now = performance.now();
    window.requestAnimationFrame = (f) => {
      window.pending = f;
      return 1;
    };
  });
  await page.waitForTimeout(100);
  const tick = (n) => page.evaluate((n) => window.tick(n), n);
  const pos = () =>
    page.evaluate(
      () =>
        document
          .querySelector("#santa-roam")
          .shadowRoot.querySelector("div")
          .getBoundingClientRect().y,
    );
  for (let i = 0; i < 70 && (await pos()) !== 304; i++) await tick(5);
  assert.equal(await pos(), 304);
  await page.evaluate(() => scrollTo(0, 180));
  await page.waitForTimeout(60);
  await tick(85);
  assert.equal(await pos(), 544);
  await page.setViewportSize({ width: 720, height: 550 });
  await page.waitForTimeout(50);
  await tick(2);
  assert.equal(await pos(), 454);
  assert.equal(await page.evaluate(() => window.shifts), 0);
  await page.evaluate(() => {
    const card = document.querySelector("article");
    card.dataset.santaHide = "";
    card.style.width = "250px";
    const other = card.cloneNode();
    other.style.left = "370px";
    document.body.append(other);
  });
  await page.waitForTimeout(40);
  const bounds = () =>
    page.evaluate(() =>
      document
        .querySelector("#santa-roam")
        .shadowRoot.querySelector("div")
        .getBoundingClientRect()
        .toJSON(),
    );
  async function until(predicate) {
    for (let n = 0; n < 110; n++) {
      await tick(8);
      const b = await bounds();
      if (predicate(b)) return b;
    }
    throw Error("No matching pose");
  }
  const peek = (b) =>
    (b.height > 63 && b.height < 67) || (b.width > 60 && b.width < 64);
  const first = await until(peek);
  await page.evaluate(() => scrollBy(0, 20));
  await tick(5);
  assert.equal((await bounds()).bottom, 200);
  await page.mouse.move(12, 15);
  await tick(210);
  await page.evaluate(() => (Math.random = () => 0.01));
  await tick(500);
  await page.mouse.move(14, 15);
  await page.evaluate(() => (Math.random = () => 0.35));
  await until((b) => peek(b) && Math.abs(b.x - first.x) > 150);
  await page.evaluate(() => {
    document.querySelector("article").dataset.santaChimney = "";
    Math.random = () => 0.39;
  });
  await page.waitForTimeout(30);
  await page.mouse.move(13, 15);
  await tick(230);
  await until((b) => b.height === 0);
  await tick(60);
  assert.equal((await bounds()).height, 96);
  const giftCount = () =>
    page.evaluate(
      () =>
        document.querySelector("#santa-roam").shadowRoot.querySelectorAll("div")
          .length - 1,
    );
  await tick(780);
  assert.ok((await giftCount()) > 0);
  await page.evaluate(() =>
    document
      .querySelector("#santa-roam")
      .shadowRoot.querySelectorAll("div")[1]
      .click(),
  );
  assert.match(
    await page.evaluate(
      () => document.querySelector("#santa-roam").shadowRoot.textContent,
    ),
    /Happy holidays/,
  );
  await tick(2200);
  assert.ok((await giftCount()) <= 4);
  await page.evaluate(() =>
    document.querySelectorAll("article").forEach((e) => e.remove()),
  );
  await page.waitForTimeout(50);
  await tick(30);
  assert.equal(await giftCount(), 1);
  await page.goto("about:blank");
  await page.setContent(
    '<h1 style="width:160px;margin-top:300px" data-santa-gift>Gift</h1><h2 style="width:160px">Other</h2>',
  );
  await page.evaluate(() => {
    window.requestAnimationFrame = (f) => {
      window.frame = f;
      return 1;
    };
    window.t = 0;
    window.tick = (n) => {
      while (n--) window.frame((window.t += 1000 / 60));
    };
  });
  await page.evaluate(() => (Math.random = () => 0.01));
  await inject({ giftFrequency: "18", maxGifts: "1" });
  for (let i = 0; i < 360 && !(await giftCount()); i++) await tick(5);
  const dropY = () =>
    page.evaluate(
      () =>
        document
          .querySelector("#santa-roam")
          .shadowRoot.querySelectorAll("div")[1]
          .getBoundingClientRect().bottom,
    );
  assert.ok((await dropY()) < 300);
  const heights = [];
  for (let i = 0; i < 50; i++) {
    await tick(3);
    heights.push(await dropY());
  }
  assert.ok(
    heights.some(
      (y, i) => i > 0 && heights[i - 1] > y && heights[i - 1] >= 299,
    ),
  );
  assert.equal(await dropY(), 300);
  await tick(1000);
  assert.equal(await giftCount(), 1);
  await tick(700);
  assert.equal(await giftCount(), 0);
  await page.goto("about:blank");
  await page.setContent('<h1 style="margin-top:380px">Delivery</h1>');
  await inject({ giftFrequency: "0", sleighInterval: "1" });
  const timing = await page.evaluate(
    () =>
      new Promise((resolve) => {
        const frames = [];
        let start = performance.now(),
          prev = start;
        requestAnimationFrame(function frame(t) {
          if (t - start > 1100) frames.push(t - prev);
          prev = t;
          if (t - start < 3050) requestAnimationFrame(frame);
          else resolve([frames.length, Math.max(...frames)]);
        });
      }),
  );
  console.log("flyby frames and max ms", timing);
  assert.ok(timing[0] > 85);
  assert.equal(await giftCount(), 1);
  await page.route("http://localhost:42319/**", (route) =>
    route.fulfill({ contentType: "text/html", body: "<body></body>" }),
  );
  await page.goto("http://localhost:42319/");
  await page.evaluate(() => {
    window.contexts = 0;
    window.AudioContext = class extends AudioContext {
      constructor() {
        super();
        window.contexts++;
      }
    };
  });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await inject({ sound: "on" });
  await page.waitForTimeout(100);
  assert.equal(await page.evaluate(() => window.contexts), 0);
  await actor.click();
  assert.equal(await page.evaluate(() => window.contexts), 1);
  await page.getByText("Mute", { exact: true }).click();
  await page.getByText("Unmute").click();
  assert.equal(await page.evaluate(() => window.contexts), 2);
  await page.getByText("Close", { exact: true }).click();
  await page.reload();
  await inject();
  assert.equal(await page.locator("#santa-roam").count(), 0);
  await page.goto("about:blank");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.evaluate(() => {
    Object.defineProperty(window, "localStorage", {
      get() {
        throw Error("blocked");
      },
    });
    window.AudioContext = class {
      constructor() {
        window.audioStarted = true;
      }
    };
    window.requestAnimationFrame = (f) => {
      window.frame = f;
      return 1;
    };
    window.t = 0;
    window.tick = (n, ms = 1000 / 60) => {
      while (n--) window.frame((window.t += ms));
    };
  });
  await page.evaluate(() => (Math.random = () => 0.2));
  await inject({ start: "left" });
  await tick(1400);
  const resting = await bounds();
  await tick(100);
  assert.equal((await bounds()).x, resting.x);
  await page.mouse.move(12, 35);
  await tick(100);
  assert.notEqual((await bounds()).x, resting.x);
  assert.equal(await page.evaluate(() => window.audioStarted), undefined);
  await page.evaluate(() => window.tick(33, 100));
  assert.equal(await page.locator("#santa-roam").count(), 1);
  await page.evaluate(() => window.tick(33, 100));
  assert.equal(await page.locator("#santa-roam").count(), 0);
  await page.goto("about:blank");
  await page.setContent(
    '<article data-santa-hide data-santa-chimney style="margin-top:260px;height:150px"></article><article data-santa-hide data-santa-gift style="height:90px"></article><button data-santa-gift>Invalid</button>',
  );
  await page.evaluate(() => {
    window.requestAnimationFrame = (f) => {
      window.frame = f;
      return 1;
    };
    window.t = 0;
    window.tick = (n) => {
      while (n--) window.frame((window.t += 1000 / 60));
    };
  });
  await inject({ snow: "on", sleighInterval: "0", giftFrequency: "0" });
  await tick(4);
  for (const name of [
    "wave",
    "hop",
    "peek",
    "chimney",
    "giftRun",
    "slip",
    "snowball",
    "nice",
    "cocoa",
    "angel",
    "snowman",
    "rudolph",
    "elf",
    "dizzy",
    "holiday",
    "chased",
    "golden",
    "sleigh",
  ]) {
    assert.equal(
      await page.evaluate((n) => SantaRoam.trigger(n), name),
      true,
      name,
    );
    await tick(name === "golden" ? 95 : name === "sleigh" ? 165 : 290);
    const hidden = await page.evaluate(
      () =>
        document.querySelector("#santa-roam").shadowRoot.querySelector("div")
          .hidden,
    );
    assert.equal(hidden, name === "sleigh", name);
    if (name === "golden")
      assert.ok(await page.locator("#santa-roam [data-golden]").count());
    assert.equal(await page.locator("#santa-roam").count(), 1);
  }
  await tick(230);
  await page.evaluate(() => {
    const actor = document
      .querySelector("#santa-roam")
      .shadowRoot.querySelector("div");
    for (let i = 0; i < 5; i++) actor.click();
  });
  await tick(168);
  assert.ok((await bounds()).y < 0);
  await tick(90);
  assert.ok((await bounds()).y >= 0);
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
