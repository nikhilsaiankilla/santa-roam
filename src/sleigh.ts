import { santa, type painter } from "./art";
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
  function advance(dt: number) {
    if (!interval) return false;
    clock += dt;
    if (clock >= interval && u >= 1) start();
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
    start,
    draw(
      dt: number,
      W: number,
      H: number,
      light: boolean,
      drop: (x: number, y: number) => void,
    ) {
      u += dt / Math.min(7, Math.max(2, interval * 0.8));
      const s = Math.max(1, Math.min(scale, Math.floor(W / 75)));
      const x = Math.round(-58 * s + (W + 70 * s) * u),
        y = Math.round(
          H * 0.17 + Math.sin(u * Math.PI * 3) * Math.min(H * 0.06, 30),
        );
      if (next <= count && u >= next / (count + 1)) {
        drop(x + 8 * s, y + 16 * s);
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
      draw(santa(Math.floor(u * 30) % 2, true), x, y - 6 * s, s);
      draw(sled, x, y + 5 * s, s);
      for (let i = 0; i < 2; i++) {
        const frame = Math.floor(u * 32 + i) % 2;
        draw(["ggggg"], x + (15 + i * 20) * s, y + 9 * s, s);
        draw(
          [
            ...deer,
            ...(frame
              ? ["...d....d.......", "..d......d......", ".kk......kk....."]
              : ["....d..d........", "....d..d........", "....kk.kk......."]),
          ],
          x + (19 + i * 20) * s,
          y + frame * s,
          s,
        );
      }
    },
  };
}
