import { santa, type painter } from "./art";
import { reindeer } from "./sleigh";
import { parcels } from "./gifts";
import type { Edge } from "./platforms";

export const durations = {
  giftRun: 4,
  slip: 3,
  chased: 1.3,
  snowball: 2,
  nice: 3.5,
  cocoa: 4,
  angel: 3.5,
  snowman: 4,
  rudolph: 4,
  elf: 3.5,
  golden: 2,
  dizzy: 4,
  holiday: 4,
};
export type SceneName = keyof typeof durations;
export type Scene = {
  name: SceneName;
  t: number;
  edge?: Edge;
  from: number;
  to: number;
  tx: number;
  ty: number;
  done: boolean;
  yes: boolean;
};
export function holiday(date = new Date()) {
  const year = date.getFullYear(),
    month = date.getMonth(),
    day = date.getDate();
  if (month === 11 && day === 25) return "Merry Christmas!";
  if (month === 11 && day === 31) return "Happy New Year!";
  const days =
    (Date.UTC(year + Number(month === 11 && day > 25), 11, 25) -
      Date.UTC(year, month, day)) /
    86400000;
  return days + " day" + (days === 1 ? "" : "s") + " until Christmas!";
}
const snowman = [
  "...kkkk...",
  "...krrk...",
  "..kkkkkk..",
  "..kwwwwk..",
  "..kwkwkk..",
  "..kwwwnnn.",
  "..krrrrk..",
  ".kwwwwwwk.",
  "kwwwkwwwbk",
  "kwwwwwwwbk",
  "kwwwkwwwbk",
  ".kbbbbbbk.",
  "..kkkkkk..",
];
const sack = [
  "..n..n..",
  "..knnk..",
  "...gg...",
  "..krrk..",
  ".karrrk.",
  "karrrrdk",
  "krrdrrdk",
  "krrddrdk",
  ".kkkkkk.",
];
const star = ["..g..", "..g..", "ggwgg", ".ggg.", "g...g"];
const mug = [
  "kkkkkk..",
  "knnnnkkk",
  "krrrrkwk",
  "krwwrkkk",
  "krrrrk..",
  ".kkkk...",
];
const elf = [
  "...eg....",
  "..eee....",
  ".eeeee...",
  "rrrrrrr..",
  "ksksksk..",
  ".ksssk...",
  "keeeeek..",
  "skgggks..",
  ".eeeee...",
  ".kk.kk...",
];
export function effects(
  ctx: CanvasRenderingContext2D,
  draw: ReturnType<typeof painter>,
  scale: number,
  snow: boolean,
) {
  const flakes = Array.from({ length: snow ? 60 : 0 }, () => ({
    x: Math.random(),
    y: Math.random(),
    speed: 15 + Math.random() * 28,
  }));
  let fireworks = 0;
  function sky(dt: number, W: number, H: number, light: boolean) {
    for (let i = 0; i < flakes.length && (!light || i < 15); i++) {
      const p = flakes[i];
      p.y = (p.y + (p.speed * dt) / H) % 1;
      const size = 2 + (i % 3);
      ctx.fillStyle = "#ffffffdb";
      ctx.fillRect(
        Math.round(W * p.x + 12 * Math.sin(p.y * 9)),
        Math.round(H * p.y),
        size,
        size,
      );
    }
    fireworks = Math.max(0, fireworks - dt);
    if (!light && fireworks)
      for (let j = 0; j < 5; j++) {
        const age = 2.6 - fireworks - j * 0.28;
        if (age < 0 || age > 1.2) continue;
        for (let i = 0; i < 24; i++) {
          const a = (i * Math.PI) / 12,
            r =
              Math.min(W * 0.15, 125) *
              (1 - Math.exp(-3 * age)) *
              (i % 2 ? 0.7 : 1);
          ctx.fillStyle = ["#ff4940", "#ffcb28", "#24bfaa", "#fff", "#ef78ff"][
            j
          ];
          ctx.fillRect(
            Math.round(W * (0.15 + j * 0.175) + r * Math.cos(a)),
            Math.round(
              H * (j % 2 ? 0.42 : 0.23) + r * Math.sin(a) + age * age * 48,
            ),
            5,
            5,
          );
        }
      }
  }
  function pose(
    a: Scene,
    x: number,
    y: number,
    W: number,
    H: number,
    mx: number,
    my: number,
    dir: number,
  ) {
    const { name, t } = a,
      s = scale,
      S = s * 24,
      c = x + S / 2,
      top = y - S,
      f = Math.floor(t * 10) % 4;
    let flip = dir < 0,
      angle = 0,
      dx = 0,
      dy = 0,
      wave = false,
      legs = true;
    const run = name === "giftRun",
      fall = name === "slip",
      dance = run && t >= 2.55;
    if (run || fall) {
      if (fall) {
        draw(
          [
            "..bbbbbbbbbbbbbbbb..",
            "bllwwwllllllllllwllb",
            ".bbbbbbbbbbbbbbbbbb.",
          ],
          x - 3 * s,
          y - s,
          Math.max(1, Math.round(s * 1.5)),
        );
        angle = -1.35 * Math.max(0, Math.min(1, (t - 0.35) * 4, (2.5 - t) * 2));
        dy = -angle * S * 0.12;
      }
      if (!dance) {
        draw(sack, x + (flip ? 15 : -4) * s, y - 16 * s, s * 2);
        if (fall && t > 0.6)
          draw(["kkkkkkkk", "kddddddk"], x - 3 * s, y - 15 * s, s * 2);
      }
      if (run && !dance)
        draw(
          parcels[f % 3],
          c - 12 * Math.ceil(s / 2),
          top - S * 0.56 - Math.abs(Math.sin(t * 10)) * s * 4,
          Math.ceil(s / 2),
        );
      if (dance) {
        wave = true;
        angle = 0.24 * Math.sin(t * 14);
        dy = -S * 0.16 * Math.abs(Math.sin(t * 10));
      }
    }
    if (name === "dizzy") {
      angle = 0.25 * Math.sin(t * 12);
      if (t < 1.6)
        for (let i = 0; i < 4; i++)
          draw(
            star,
            c + S * 0.5 * Math.cos(t * 5 + i * 1.57),
            top - 4 * s + 3 * s * Math.sin(t * 5 + i * 1.57),
            s,
          );
      else
        for (const side of [-1, 1])
          for (let i = 0; i < 6; i++)
            draw(
              [".ww.", "wbbw", ".gg."],
              c + side * (5 + (i % 3)) * s,
              y + (i + f) * s,
              s,
            );
    }
    if (name === "nice" || name === "snowball") flip = mx < c;
    if (name === "nice" && t > 2) {
      if (a.yes) dy = 2 * s * Math.sin(t * 13);
      else dx = 2 * s * Math.sin(t * 15);
    }
    if (name === "angel") {
      angle = Math.PI / 2;
      wave = f % 2 === 0;
      for (let side = -1; side <= 1; side += 2)
        for (let j = 0; j < 10; j++)
          draw(
            [".bb.", "bwwb", ".bb."],
            c + Math.cos(j * 0.17) * side * S * 0.55 - 4 * s,
            y - S * 0.45 + Math.sin(j * 0.17) * side * S * 0.45 - 4 * s,
            s * 2,
          );
    }
    if (name === "cocoa") {
      legs = false;
      dy = 4 * s;
    }
    if (name === "holiday" || name === "golden" || name === "elf") wave = true;
    if (name === "snowman") {
      flip = c > W * 0.6;
      dy = Math.abs(Math.sin(t * 5)) * 3 * s;
    }
    ctx.save();
    ctx.translate(c + dx, y - S / 2 + dy);
    ctx.rotate(angle);
    const rows = santa(f, wave);
    draw(legs ? rows : rows.slice(0, 21), -S / 2, -S / 2, s, flip);
    ctx.restore();
    if (name === "cocoa") {
      for (const side of [-1, 1])
        draw(
          ["kbbbk", "kdddk", "kkkkk"],
          c + side * 5 * s - 2 * s,
          y + s * (1 + Math.sin(t * 6) * side),
          s,
        );
      const h = y - s * (9 + Math.max(0, Math.sin(t * 3)) * 4);
      draw(mug, c, h, s);
      for (let i = 0; i < 3; i++)
        draw(
          ["w.", ".b"],
          c + s * (2 + Math.sin(t * 4 + i)),
          h - s * ((t * 6 + i * 3) % 9),
          s,
        );
    }
    if (name === "nice") {
      const length = Math.floor(2 + Math.min(1, t) * 11);
      draw(
        [
          "kkkkkkkkkk",
          "kggggggggk",
          ...Array.from({ length }, (_, i) =>
            i % 3 ? "kwwwwwwwwk" : "kwnnnnnwwk",
          ),
          "kggggggggk",
          "kkkkkkkkkk",
        ],
        c - 5 * s,
        y - 12 * s,
        s,
      );
      if (t > 2)
        draw(
          a.yes
            ? ["....e", "...ee", "e.ee.", "eee..", ".e..."]
            : ["r...r", ".r.r.", "..r..", ".r.r.", "r...r"],
          c - 3 * s,
          top - 6 * s,
          s,
        );
    }
    if (name === "snowball") {
      const u = Math.min(1, Math.max(0, (t - 0.35) / 0.8)),
        bx = c + (a.tx - c) * u,
        by = y - S * 0.55 + (a.ty - y + S * 0.55) * u - 260 * u * (1 - u);
      if (u < 1) draw([".bbb.", "bwwwb", "bwwwb", ".bbb."], bx, by, s);
      else
        for (let i = 0; i < 14; i++)
          draw(
            ["wb", "bw"],
            bx + Math.sin(i * 2) * 65 * (t - 1.15),
            by + Math.cos(i * 2) * 65 * (t - 1.15) + 90 * (t - 1.15) ** 2,
            s,
          );
    }
    if (name === "snowman") {
      const count = Math.min(13, Math.floor(t * 5));
      if (count)
        draw(
          snowman.slice(-count),
          flip ? x - S * 0.85 : x + S * 0.84,
          y - count * s * 2,
          s * 2,
        );
    }
    if (name === "rudolph") {
      const rx = ((W + S) * t) / 4 - S,
        ry = H - S - 4 * Math.abs(Math.sin(t * 12));
      draw(reindeer[f], rx, ry, s);
      if (Math.hypot(mx - rx - S, my - ry - S * 0.35) < 155) {
        ctx.save();
        ctx.shadowColor = "#ff0000";
        ctx.shadowBlur = 18;
        draw([".rr.", "rwar", ".rr."], rx + S - 3 * s, ry + 7 * s, s);
        ctx.restore();
      }
    }
    if (name === "elf" && a.edge) {
      const r = a.edge.el.getBoundingClientRect(),
        ex = (r.left + r.right) / 2 - 9 * s,
        ey = r.top - 20 * s * Math.min(1, t * 3, (3.5 - t) * 3);
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, W, r.top);
      ctx.clip();
      draw(elf, ex, ey, s * 2);
      draw(["ss", "ee"], ex + 13 * s, ey + (f + 7) * s, s * 2);
      ctx.restore();
    }
    if (name === "holiday") {
      const text = holiday();
      ctx.font = "bold 15px monospace";
      const width = ctx.measureText(text).width + 20,
        bx = Math.max(2, Math.min(W - width - 2, c - width / 2)),
        by = Math.max(3, top - 43);
      ctx.fillStyle = "#302231";
      ctx.fillRect(bx - 2, by - 2, width + 4, 35);
      ctx.fillStyle = "#fffbea";
      ctx.fillRect(bx, by, width, 31);
      ctx.fillStyle = "#302231";
      ctx.fillText(text, bx + 10, by + 21);
    }
  }
  return {
    sky,
    pose,
    burst() {
      fireworks = 2.6;
    },
  };
}
