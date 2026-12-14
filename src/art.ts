export const colors: Record<string, string> = {
  k: "#301e32",
  r: "#db2033",
  a: "#ff4940",
  w: "#fffbea",
  b: "#bee0ed",
  s: "#ffba86",
  p: "#fe8064",
  g: "#ffce42",
  e: "#108553",
  n: "#bf732b",
  l: "#67d4fb",
  d: "#753538",
};
const face = [
  ".........kkkkkk.........",
  ".......kkraaaarkk.......",
  "......kraaaarrrrrk......",
  ".....kraarrrrrrrrrk.....",
  "....krarrddddrrrrrrk....",
  "...kkrrkkwwwwwwwwwwkk...",
  "..kwwkkwwwwwwwwwwwwwk...",
  "..kwwkkbbbbbbbbbbbbbk...",
  "...kk.kwwssssssssswk....",
  "......kwsskksssskkswk...",
  "......kwsskksssskkswk...",
  ".....kwwppsspppssppwk...",
  "....krwwwwwwssswwwwwk...",
  "...kraabwwwwddwwwwwbrk..",
  "..kraaarrbwwwwwwwbrrark.",
  "..kwwwaarrrbwwwbrrrawwk.",
  "..kbbwwrrrkkgggkkrrwwbk.",
  "..krrrkkkkkgkkkgkkkkrrk.",
  "...kkkrrrrkkgggkkrrrkk..",
  ".....krrrrrrwwrrrrrk....",
  ".....kwwwwwkkwwwwwwk....",
  "......kdddk..kdddk......",
  ".....kddddkk.kdddkk.....",
  ".....kkkkkkk.kkkkkk.....",
];
function patch(rows: string[], x: number, y: number, detail: string[]) {
  detail.forEach((row, i) => {
    const line = rows[y + i];
    rows[y + i] = line.slice(0, x) + row + line.slice(x + row.length);
  });
}
export function santa(frame: number, wave = false, sleep = false) {
  const rows = face.slice(),
    f = frame % 4;
  if (sleep) patch(rows, 9, 9, ["ssssssssss", "skksssskks"]);
  if (wave) {
    const offset = [1, 0, 1, 2][f];
    patch(rows, 19, 10 + offset, [
      "..kk.",
      ".krrk",
      ".kark",
      ".kwwk",
      "krbbk",
      "krrk.",
      "kk...",
    ]);
  } else if (!sleep) {
    const offsets = [
      [0, 0],
      [-2, 1],
      [0, 0],
      [1, -2],
    ][f];
    for (let j = 0; j < 3; j++) rows[21 + j] = ".".repeat(24);
    for (let i = 0; i < 2; i++)
      patch(rows, 5 + 8 * i + offsets[i], 21, [
        ".kdddk.",
        "kddddkk",
        "kkkkkkk",
      ]);
    if (f === 2) patch(rows, 2, 16, [".kbbwk", ".krrrk", "..kkk."]);
  }
  return rows;
}
// Expand a compact sprite to the shared grid and outline exposed pixels.
export function sprite(rows: string[]) {
  const w = Math.max(...rows.map((r) => r.length));
  const cells = Array.from({ length: 24 }, (_, j) =>
    Array.from({ length: 24 }, (_, i) =>
      i && j && i < 23 && j < 23
        ? rows[Math.floor(((j - 1) * rows.length) / 22)][
            Math.floor(((i - 1) * w) / 22)
          ] || "."
        : ".",
    ),
  );
  return cells.map((row, j) =>
    row
      .map((p, i) =>
        p === "." &&
        [row[i - 1], row[i + 1], cells[j - 1]?.[i], cells[j + 1]?.[i]].some(
          (c) => c && c !== "." && c !== "k",
        )
          ? "k"
          : p,
      )
      .join(""),
  );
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
