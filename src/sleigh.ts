import { sprite, santa, type painter } from "./art";
const deer = [
  "..........d..d..",
  ".........dd.dd..",
  "..........dd....",
  ".......dd.ddkk..",
  "........kdddwdk.",
  "........kdddkddr",
  "........kdddddk.",
  "..d.....kddkkk..",
  "..kddddddddk....",
  "..kdddgdddgk....",
  "..kdddddddk.....",
  "...kssssssk.....",
];
export const sled = [
  "gg..............",
  "krk...........gg",
  "krrkkkkkkkk..kak",
  "kraaaaaaaakkkrk.",
  "krrrrrrrrrrrrk..",
  ".kggggggggggk...",
  "..kkdkkkkdkk..g.",
  "....d....d...gg.",
  "..gggggggggggg..",
];
export const reindeer = Array.from({ length: 4 }, (_, i) =>
  sprite([
    ...deer,
    ...[
      ["....d..d........", "....d..d........", "....kk.kk......."],
      ["...d....d.......", "..d......d......", ".kk......kk....."],
      ["...d....d.......", "...d....d.......", "...kk...kk......"],
      ["....d..d........", ".....dd.........", "....kkkk........"],
    ][i],
  ]),
);
const runner = sprite(sled);
export function sleigh(
  draw: ReturnType<typeof painter>,
  interval: number,
  scale: number,
  laugh: () => void,
) {
  let clock = 0,
    u = 1,
    count = 0,
    next = 0;
  function advance(dt: number, busy: boolean) {
    clock += dt;
    if (!busy && interval && clock >= interval && u >= 1) start();
    return u < 1;
  }
  function start() {
    laugh();
    clock = 0;
    u = 0;
    count = 1 + Math.floor(Math.random() * 3);
    next = 1;
  }
  return {
    advance,
    cancel() {
      u = 1;
      clock = 0;
    },
    start,
    draw(
      dt: number,
      W: number,
      H: number,
      light: boolean,
      drop: (x: number, y: number) => void,
    ) {
      u += dt / Math.min(6, Math.max(2, (interval || 8) * 0.8));
      const s = Math.max(1, Math.min(scale, Math.floor(W / 105)));
      const x = Math.round(-87 * s + (W + 94 * s) * u),
        y = Math.round(
          H * 0.17 + Math.sin(u * Math.PI * 3) * Math.min(H * 0.06, 30),
        );
      if (next <= count && u >= next / (count + 1)) {
        drop(x + 12 * s, y + 24 * s);
        next++;
      }
      if (!light)
        for (let i = 1; i <= 14; i++) {
          const t = u * 10 + i;
          draw(
            Math.sin(t * 4) > 0 ? [".w.", "wgw", ".w."] : ["g"],
            x - i * 4 * s,
            y + (11 + Math.sin(t) * 4) * s,
            Math.max(1, Math.floor(s / 2)),
          );
        }
      draw(santa(Math.floor(u * 30) % 4, true), x, y - 11 * s, s);
      draw(runner, x, y + 5 * s, s);
      for (let i = 0; i < 2; i++) {
        const frame = Math.floor(u * 32 + i) % 4;
        draw(["ggggg"], x + (22 + i * 28) * s, y + 9 * s, s);
        draw(reindeer[frame], x + (26 + i * 28) * s, y + (frame % 2) * s, s);
      }
    },
  };
}
