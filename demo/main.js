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
