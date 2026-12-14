export const colors: Record<string, string> = {
  k: "#301e32",
  r: "#db2033",
  a: "#ff4940",
  w: "#fffbea",
  b: "#bee0ed",
  s: "#ffba86",
  p: "#fe8064",
  g: "#ffce42",
  d: "#753538",
};
const face = [
  "......kkkkk.....",
  ".....krrrrrk....",
  "....kraaaarrk...",
  "...krraaaarrk...",
  "..kwkrrrrrrrrk..",
  "..kbkwwwwwwwwk..",
  "...kkbbwwwwbbk..",
  "....kwssksskwk..",
  "....kwpssppswk..",
  "...krwwwwwwwwk..",
  "..karbwwddwwbrk.",
  "..kwrrbwwwwbrwk.",
  "..kpkddkggkddpk.",
  "...kkrrrrrrrrk..",
  "....kbbkkkbbk...",
  "....kkkk.kkkk...",
];
export function santa(frame: number, wave = false, sleep = false) {
  const rows = face.slice();
  if (frame) {
    rows[14] = "...kbbk...kbbk..";
    rows[15] = "..kkkk....kkkk..";
  }
  if (wave) {
    for (let i = 0; i < 6; i++)
      rows[i + 8] =
        rows[i + 8].slice(0, 12) +
        [
          "wk.k",
          frame ? "wkpk" : "wk.k",
          frame ? "brwk" : "bwpk",
          "rrrk",
          "dkk.",
          "rk..",
        ][i];
  }
  if (sleep) rows[7] = "....kwsssssswk..";
  return rows;
}
export function painter(ctx: CanvasRenderingContext2D) {
  ctx.imageSmoothingEnabled = false;
  const sprites = new Map<string, HTMLCanvasElement>();
  return (rows: string[], x: number, y: number, size: number, flip = false) => {
    const key = rows.join("/");
    let c = sprites.get(key);
    if (!c) {
      c = document.createElement("canvas");
      c.width = Math.max(...rows.map((r) => r.length));
      c.height = rows.length;
      const brush = c.getContext("2d")!;
      rows.forEach((row, j) =>
        [...row].forEach((p, i) => {
          if (colors[p]) {
            brush.fillStyle = colors[p];
            brush.fillRect(i, j, 1, 1);
          }
        }),
      );
      sprites.set(key, c);
    }
    ctx.save();
    ctx.translate(Math.round(x) + (flip ? size * c.width : 0), Math.round(y));
    if (flip) ctx.scale(-1, 1);
    ctx.drawImage(c, 0, 0, c.width * size, c.height * size);
    ctx.restore();
  };
}
