import type { Edge } from "./platforms";
import { sprite, type painter } from "./art";
export const box = [
  "..kk..kk..",
  ".kggkkggk.",
  ".kkggggkk.",
  "kkkkkkkkkk",
  "kaaaaggaak",
  "krrrgggrrk",
  "kkkkggkkkk",
  ".krrggrrk.",
  ".krrggrrk.",
  ".kkkkkkkk.",
];
export const parcels = [
  box,
  [".kk....kk.", ".kggkkggk.", ...box.slice(2)],
  ["...kkkk...", "..kggggk..", ...box.slice(2)],
].map(sprite);
const gold = parcels[0].map((row) =>
  row.replace(/g/g, "w").replace(/[ar]/g, "g"),
);
export function giftEdges(edges: Edge[]) {
  return edges.filter(
    (e) =>
      e.right - e.left >= 80 &&
      !e.el.closest(
        "p,label,span,input,select,textarea,button,[role=button],[contenteditable=true]",
      ),
  );
}
export function presents(
  shadow: ShadowRoot,
  draw: ReturnType<typeof painter>,
  ctx: CanvasRenderingContext2D,
  scale: number,
  max: number,
  frequency: number,
  open: (x: number, y: number) => void,
  laugh: () => void,
  celebrate: () => void,
) {
  const s = Math.max(1, Math.round(scale * 0.4)),
    size = 24 * s;
  type Gift = {
    edge: Edge;
    golden: boolean;
    slot: number;
    rolling: boolean;
    x: number;
    y: number;
    v: number;
    age: number;
    button: HTMLElement;
  };
  const gifts = new Set<Gift>();
  let particles: {
    x: number;
    y: number;
    v: number;
    w: number;
    t: number;
    color: string;
  }[] = [];
  let clock = 0;
  function remove(g: Gift) {
    g.button.remove();
    gifts.delete(g);
  }
  function drop(
    edges: Edge[],
    origin?: number,
    height = 0,
    toss = false,
    special = false,
    slot?: number,
  ) {
    if (gifts.size >= max) return;
    const free = giftEdges(edges).filter(
      (e) =>
        (toss || e.top > height + size) &&
        (slot !== undefined || ![...gifts].some((g) => g.edge.el === e.el)),
    );
    const hooks = free.filter((e) => e.el.hasAttribute("data-santa-gift"));
    const cards = free.filter((e) =>
      e.el.matches("article,section,h1,h2,h3,h4,h5,h6,[data-santa-hide],.card"),
    );
    const list = hooks.length ? hooks : cards.length ? cards : free;
    const e =
      origin === undefined
        ? list[Math.floor(Math.random() * list.length)]
        : list.sort(
            (a, b) =>
              Math.abs(a.left + a.right - 2 * origin) -
              Math.abs(b.left + b.right - 2 * origin),
          )[0];
    if (!e) return;
    const button = document.createElement("div");
    button.style.cssText =
      "position:absolute;top:0;left:0;cursor:pointer;pointer-events:auto;width:" +
      size +
      "px;height:" +
      size +
      "px";
    const g = {
      edge: e,
      golden: special || Math.random() < 0.05,
      slot: slot ?? 0.5,
      rolling: slot !== undefined,
      x: origin ?? (e.left + e.right - size) / 2,
      y: toss ? Math.min(height, e.top) - size : height - size,
      v: toss ? -240 : 0,
      age: 0,
      button,
    };
    if (g.golden) button.dataset.golden = "true";
    button.onclick = () => {
      remove(g);
      for (let i = 0; i < 26; i++)
        particles.push({
          x: g.x + size / 2,
          y: g.y,
          v: Math.random() * 320 - 160,
          w: -Math.random() * 320,
          t: 0.8,
          color: ["#f64247", "#ffbe29", "#13b78a", "#75adff"][i % 4],
        });
      open(g.x, g.y);
      if (g.golden) celebrate();
    };
    gifts.add(g);
    shadow.append(button);
    laugh();
  }
  function update(
    dt: number,
    edges: Edge[],
    light: boolean,
    actor?: { x: number; y: number },
  ) {
    if (actor && frequency && (clock += dt) >= frequency) {
      clock = 0;
      drop(edges, actor.x, actor.y, true);
    }
    for (const g of gifts) {
      const e = edges.find((r) => r.el === g.edge.el);
      if (!e || (g.age += dt) >= 30) {
        remove(g);
        continue;
      }
      g.edge = e;
      const end = e.top - size,
        target = e.left + (e.right - e.left - size) * g.slot;
      g.x += (target - g.x) * Math.min(1, dt * (g.rolling ? 3 : 6));
      g.y += (g.v += 980 * dt) * dt;
      if (g.y >= end && g.v >= 0) {
        g.y = end;
        g.v = g.v > 70 ? -0.39 * g.v : 0;
        if (!g.rolling) g.x = target;
      }
      g.button.style.transform = "translate(" + g.x + "px," + g.y + "px)";
      ctx.globalAlpha = Math.min(1, 30 - g.age);
      ctx.save();
      ctx.translate(Math.round(g.x + size / 2), Math.round(g.y + size / 2));
      if (g.rolling) ctx.rotate(((g.x - target) / size) * 4);
      draw(
        g.golden ? gold : parcels[g.v < 0 ? 1 : g.v > 80 ? 2 : 0],
        -size / 2,
        -size / 2,
        s,
      );
      if (g.golden)
        draw(
          [".w.", "www", ".w."],
          Math.cos(g.age * 5) * size * 0.48,
          -size * 0.55,
          s,
        );
      ctx.restore();
      ctx.globalAlpha = 1;
    }
    particles = light
      ? []
      : particles.filter((p) => {
          p.x += p.v * dt;
          p.y += (p.w += 640 * dt) * dt;
          ctx.fillStyle = p.color;
          ctx.fillRect(Math.round(p.x), Math.round(p.y), s, s * 2);
          return (p.t -= dt) > 0;
        });
  }
  return {
    drop,
    size,
    reserve(n: number, edge?: Edge) {
      if (edge) for (const g of gifts) if (g.edge.el === edge.el) remove(g);
      while (gifts.size && gifts.size + n > max) remove([...gifts][0]);
      return Math.min(n, max);
    },
    update,
    clear() {
      gifts.forEach(remove);
      particles = [];
    },
  };
}
