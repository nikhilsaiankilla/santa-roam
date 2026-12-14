import { landscape, cabin } from "./scene";
import { painter } from "../src/art";
import { box } from "../src/gifts";
import { sled } from "../src/sleigh";
landscape();
cabin();
window.addEventListener("resize", landscape);
document
  .querySelectorAll('canvas[width="16"]')
  .forEach((el, i) =>
    painter(el.getContext("2d"))(
      [
        box,
        [
          "....kkkk",
          "...krrrk",
          "...krrrk",
          "kk.krrrk",
          "krkrrrrk",
          "krrrrrrk",
          ".krrrrrk",
          ".kwwwwwk",
          ".kkkkkkk",
        ],
        box,
        sled,
      ][i],
      i === 3 ? 0 : 3,
      3,
      1,
    ),
  );
const copy = document.querySelector(".install button");
const snippet = document.querySelector("code");
snippet.textContent = snippet.textContent.replace(/\s+/g, " ");
const icon = copy.innerHTML;
copy.onclick = async () => {
  const code = document.querySelector("code");
  try {
    await navigator.clipboard.writeText(code.textContent);
    copy.textContent = "Copied";
    setTimeout(() => (copy.innerHTML = icon), 1500);
  } catch {
    window.getSelection().selectAllChildren(code);
  }
};
const form = document.querySelector("form");
function update() {
  const config = {};
  for (const el of form.querySelectorAll("input")) {
    if (el.type === "range") {
      el.previousElementSibling.value = el.value + "×";
      el.style.setProperty(
        "--pct",
        ((el.value - el.min) / (el.max - el.min)) * 100 + "%",
      );
      config[el.name] = el.value;
    } else {
      el.nextElementSibling.textContent = el.checked ? "On" : "Off";
      config[el.name] =
        el.name === "sound"
          ? el.checked
            ? "on"
            : "off"
          : el.checked
            ? "20"
            : "0";
    }
  }
  return config;
}
update();
form.oninput = () => {
  const api = window.SantaRoam;
  api.destroy();
  api.setConfig(update());
};
const rows = [
  ["size", "4", "Integer pixel scale, 1–12"],
  ["speed", "1", "Walking speed, 0.1–5"],
  ["start", "random", "left, right or random"],
  ["snow", "off", "on or off for light snowfall"],
  ["sound", "off", "on or off, after interaction"],
  ["sleigh-interval", "60", "Seconds between flights, 0 disables"],
  ["gift-message", "Happy holidays!", "Plain text in opened gifts"],
  ["gift-link", "None", "Optional HTTP or HTTPS link"],
  ["gift-frequency", "12", "Seconds between regular drops, 0 disables"],
  ["max-gifts", "3", "Maximum visible gifts, 0–30"],
  ["credit", "on", "on or off for the maker link"],
  ["santa-land", "—", "Walk on the top edge"],
  ["santa-hide", "—", "Peek from behind the element"],
  ["santa-gift", "—", "Prefer this gift landing spot"],
  ["santa-chimney", "—", "Enter and reappear elsewhere"],
  ["santa-ignore", "—", "Skip this subtree"],
];
for (const [key, value, usage] of rows) {
  const row = document.querySelector("tbody").insertRow();
  for (const text of ["data-" + key, value, usage])
    row.insertCell().textContent = text;
}

const menu = document.querySelector(".controls select");
const names = {
  wave: "Wave",
  hop: "Hop across cards",
  peek: "Peek",
  chimney: "Chimney",
  giftRun: "Gift run",
  slip: "Slip and spill",
  chased: "Chased",
  snowball: "Snowball",
  nice: "Naughty or nice",
  cocoa: "Cocoa break",
  angel: "Snow angel",
  snowman: "Mini snowman",
  rudolph: "Rudolph",
  elf: "Elf",
  golden: "Golden gift",
  dizzy: "Dizzy jetpack",
  holiday: "Holiday greeting",
  sleigh: "Sleigh ride",
};
for (const [name, label] of Object.entries(names))
  menu.add(new Option(label, name));
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
function play(name) {
  if (reduced.matches) return;
  const api = window.SantaRoam;
  api.start();
  const cards = document.querySelector(".cards");
  const r = cards.getBoundingClientRect();
  if (r.top < 200 || r.top > innerHeight - 110)
    scrollBy(0, r.top - innerHeight * 0.55);
  requestAnimationFrame(() => requestAnimationFrame(() => api.trigger(name)));
}
menu.onchange = () => {
  if (menu.value) play(menu.value);
  menu.value = "";
};
document.querySelector("#surprise").onclick = () => {
  const keys = Object.keys(names);
  play(keys[Math.floor(Math.random() * keys.length)]);
};
function showcase() {
  if (reduced.matches) return;
  document.querySelector(".intro").setAttribute("data-santa-ignore", "");
  scrollTo(0, 0);
  landscape();
  const api = window.SantaRoam;
  api.destroy();
  api.setConfig({
    size: Math.max(1, Math.min(4, Math.floor((innerWidth * 0.28) / 48))),
    start: "left",
    sleighInterval: 0,
    giftFrequency: 0,
    snow: "on",
    maxGifts: 4,
  });
  const cues = [
    [0, "wave"],
    [1.5, "hop"],
    [3, "hop"],
    [4.6, "hop"],
    [6.2, "peek"],
    [11.5, "giftRun"],
    [16.8, "slip"],
    [21.1, "golden"],
    [24, "sleigh"],
  ];
  let elapsed = 0,
    prev = 0;
  function frame(now) {
    if (reduced.matches) return;
    if (prev) elapsed += Math.min(0.08, (now - prev) / 1000);
    prev = now;
    if (cues.length && elapsed >= cues[0][0]) {
      const [, name] = cues.shift();
      const golden =
        name === "sleigh" &&
        document
          .querySelector("#santa-roam")
          ?.shadowRoot.querySelector("[data-golden]");
      if (golden) golden.click();
      else api.trigger(name);
    }
    if (elapsed < 30) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
if (new URLSearchParams(location.search).get("showcase") === "1")
  window.addEventListener("load", showcase, { once: true });
