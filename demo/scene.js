import { painter, santa } from "../src/art";
const ink = "#172d42",
  white = "#fffefa",
  ice = "#b0d7f5",
  red = "#db3936",
  wood = "#9c4835",
  gold = "#ffce4f";
function pen(c) {
  return (x, y, w, h, color) => {
    c.fillStyle = color;
    c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  };
}
function pine(r, x, y, n, colors) {
  r(x - n, y - 8 * n, 2 * n, 9 * n, colors[0]);
  for (let j = 2; j >= 0; j--) {
    const h = y - (36 - j * 8) * n;
    for (let k = 0; k < 7 + j; k++) {
      const a = (k + 1) * n,
        b = h + k * 2 * n;
      r(x - a, b, a * 2, 2 * n, colors[k < 3 ? 2 : 0]);
      if (k >= 2) r(x - a, b, a, 2 * n, colors[1]);
      if (k < 4 || k === 6) r(x - a, b, a * 2, 2 * n, colors[2]);
    }
  }
}
export function landscape() {
  const world = document.querySelector("#world");
  const w = (world.width = Math.round(world.clientWidth / 3)),
    h = (world.height = Math.round(world.clientHeight / 3));
  const r = pen(world.getContext("2d"));
  let seed = 22;
  const rng = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < w * 0.48; i++) {
    const x = rng() * w,
      y = rng() * h;
    r(x, y, 1, 1, white);
    if (i % 8 === 0) {
      r(x - 1, y, 3, 1, white);
      r(x, y - 1, 1, 3, white);
    }
  }
  for (const [x, y] of [
    [0.6, 0.13],
    [0.94, 0.2],
    [0.03, 0.58],
    [0.43, 0.05],
  ]) {
    for (let j = 0; j < 6; j++)
      r(w * x - 10 + j * 4, h * y, 6, -2 - Math.sin(j * 0.64) * 4, "#eaf8ff");
  }
  for (let x = 0; x < w; x += 4) {
    const y = h - 24 - 7 * Math.sin(x / 27);
    r(x, y, 4, 60, "#a6d5f3");
    if (rng() < 0.55)
      pine(r, x, y, x < w * 0.54 ? 1 : Math.round(1 + rng()), [
        "#a6d5f3",
        "#a6d5f3",
        "#dff5ff",
      ]);
  }
  for (let x = 0; x < w; x += 3) {
    r(x, h - 21 + Math.sin(x / 28) * 5, 3, 32, "#dbeeff");
    r(x, h - 13 + Math.sin(x / 36) * 4, 3, 24, "#f5faff");
  }
}
export function cabin() {
  const c = document.querySelector("#house").getContext("2d"),
    r = pen(c);
  const tree = (x, y, n) => pine(r, x, y, n, ["#174959", "#247676", white]);
  tree(125, 105, 2);
  tree(141, 112, 3);
  tree(25, 105, 2);
  r(6, 112, 150, 5, ice);
  r(17, 117, 122, 2, ice);
  // Chimney and brickwork
  r(105, 28, 16, 33, ink);
  r(107, 30, 12, 30, wood);
  for (let j = 0; j < 5; j++) r(107 + (j % 2) * 5, 33 + j * 4, 6, 2, red);
  r(103, 26, 20, 7, ink);
  r(105, 28, 16, 3, red);
  r(103, 24, 20, 4, white);
  // Timber walls
  r(34, 64, 91, 48, ink);
  r(36, 65, 87, 45, wood);
  for (let j = 0; j < 9; j++) r(36, 69 + j * 5, 87, 2, "#713937");
  r(37, 65, 40, 45, "#c96b3d");
  for (let j = 0; j < 9; j++) r(37, 69 + j * 5, 40, 2, wood);
  function windowAt(x, y) {
    r(x - 2, y - 2, 17, 21, ink);
    r(x, y, 13, 17, gold);
    r(x, y, 13, 4, "#ff9438");
    r(x + 5, y, 2, 17, wood);
    r(x, y + 7, 13, 2, wood);
    r(x - 3, y + 17, 19, 3, white);
  }
  windowAt(83, 81);
  windowAt(104, 81);
  r(46, 78, 22, 34, ink);
  r(49, 80, 16, 30, "#27665c");
  r(51, 82, 12, 10, ink);
  r(53, 84, 8, 6, gold);
  r(60, 99, 3, 3, gold);
  r(42, 108, 30, 4, ice);
  r(41, 108, 32, 2, white);
  // Stepped gable
  for (let i = 0; i < 15; i++) {
    const x = 55 - i * 2,
      y = 39 + i * 2;
    r(x, y, 47 + i * 4, 5, ink);
    r(x + 2, y, 43 + i * 4, 3, red);
    r(x + 3, y, 2 + i * 4, 4, ink);
    r(x + 6, y + 1, i * 4 - 4, 3, wood);
    r(x, y - 3, 45 + i * 4, 3, white);
    r(x, y, 6 + i * 4, 2, ice);
  }
  for (let i = 0; i < 13; i++) {
    r(56 - i * 2, 45 + i * 2, 3 + i * 4, 3, "#bf623b");
    r(53 - i * 2, 43 + i * 2, 5, 3, white);
  }
  r(81, 66, 51, 6, ink);
  r(81, 65, 51, 4, white);
  for (let i = 0; i < 11; i++) {
    r(82 + i * 5, 69, 2, 3, ink);
    r(82 + i * 5, 72, 3, 3, [gold, "#f54447", "#68ebc4"][i % 3]);
  }
  r(51, 56, 12, 12, ink);
  r(53, 58, 8, 8, gold);
  r(56, 58, 2, 8, wood);
  r(53, 61, 8, 2, wood);
  for (const x of [25, 74, 101]) {
    r(x, 106, 28, 6, ice);
    r(x + 3, 104, 20, 5, white);
    r(x, 107, 28, 3, white);
  }
  tree(14, 113, 2);
  // Snowman
  r(128, 98, 13, 16, ink);
  r(126, 101, 17, 11, ink);
  r(128, 101, 13, 11, white);
  r(130, 99, 9, 15, white);
  r(128, 88, 13, 12, ink);
  r(130, 88, 9, 11, white);
  r(131, 92, 2, 2, ink);
  r(136, 92, 2, 2, ink);
  r(126, 95, 8, 2, "#ff8b32");
  r(126, 87, 17, 3, ink);
  r(129, 80, 11, 8, ink);
  r(129, 84, 11, 2, red);
  r(127, 98, 15, 3, red);
  r(138, 99, 3, 8, red);
  r(133, 104, 2, 2, ink);
  r(133, 109, 2, 2, ink);
  c.imageSmoothingEnabled = false;
  painter(c)(santa(1, true), 69, 7, 2);
}
