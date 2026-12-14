import { painter, santa } from "./art";
import { presents } from "./gifts";
import { voice } from "./sound";
const guard = Symbol.for("santa-roam.running");
const host = window as Window & { [guard]?: boolean };
const key = "santa-roam:closed";
let debug = false;
import { sleigh } from "./sleigh";
import { platforms, type Edge } from "./platforms";
const options = { ...(document.currentScript as HTMLScriptElement)?.dataset };
const clamp = (v: number, l: number, h: number) => Math.max(l, Math.min(h, v));
const number = (v: string | undefined, f: number, min: number, max: number) =>
  v?.trim() && Number.isFinite(+v) ? clamp(+v, min, max) : f;
const rand = (lo: number, hi: number) => lo + Math.random() * (hi - lo);
function mount(o: Record<string, string | undefined>) {
  const root = document.createElement("div");
  root.id = "santa-roam";
  root.setAttribute("aria-hidden", "true");
  root.style.cssText =
    "all:initial!important;position:fixed!important;inset:0!important;pointer-events:none!important;z-index:2147483647!important;overflow:hidden!important";
  const shadow = root.attachShadow({ mode: "open" });
  const canvas = document.createElement("canvas");
  canvas.style.cssText =
    "display:block;width:100%;height:100%;pointer-events:none";
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const draw = painter(ctx);
  const hit = document.createElement("div");
  hit.style.cssText =
    "position:absolute;left:0;top:0;pointer-events:auto;cursor:pointer";
  shadow.append(canvas, hit);
  document.body.append(root);
  const abort = new AbortController(),
    signal = abort.signal;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const scale = Math.round(number(o.size, 4, 1, 12)),
    S = 24 * scale,
    speed = number(o.speed, 1, 0.1, 5);
  let W = 0,
    H = 0,
    x = 0,
    y = 0,
    dir =
      o.start === "right" || (o.start !== "left" && Math.random() < 0.5)
        ? -1
        : 1;
  let state = "walk",
    timer = 3,
    time = 0,
    quiet = 0,
    raf = 0,
    prev = 0,
    bad = 0,
    light = false;
  const sound = voice(o.sound === "on", signal);
  let audible = o.sound === "on";
  const popup = document.createElement("div");
  popup.style.cssText =
    "position:absolute;pointer-events:auto;z-index:2;background:#fffbed;color:#302231;border:3px solid;padding:12px;box-shadow:3px 3px #302231;font:bold 14px/1.4 monospace;max-width:min(220px,75vw);overflow-wrap:anywhere;max-height:60vh;overflow:auto";
  let hideTimer = 0;
  function openGift(gx: number, gy: number) {
    popup.textContent = o.giftMessage || "Happy holidays!";
    if (o.giftLink)
      try {
        const url = new URL(o.giftLink, location.href);
        if (["https:", "http:"].includes(url.protocol)) {
          const a = document.createElement("a");
          a.tabIndex = -1;
          a.href = url.href;
          a.target = "_blank";
          a.rel = "noopener";
          a.textContent = "Open gift ↗";
          popup.append(document.createElement("br"), a);
        }
      } catch {}
    show(gx, gy);
  }
  function show(gx: number, gy: number) {
    shadow.append(popup);
    popup.style.left = clamp(gx, 4, W - popup.offsetWidth - 6) + "px";
    popup.style.top =
      clamp(gy - popup.offsetHeight - 8, 4, H - popup.offsetHeight - 6) + "px";
    clearTimeout(hideTimer);
    hideTimer = window.setTimeout(() => popup.remove(), 8000);
  }
  const gifts = presents(
    shadow,
    draw,
    ctx,
    scale,
    Math.floor(number(o.maxGifts, 3, 0, 30)),
    number(o.giftFrequency, 12, 0, 86400),
    openGift,
    sound.laugh,
  );
  const fly = sleigh(
    draw,
    number(o.sleighInterval, 60, 0, 86400),
    scale,
    sound.laugh,
  );
  let riding = false;
  const paragraphs: DOMRect[] = [];
  const scan = platforms(root, signal, paragraphs);
  function clearAbove(left: number, right: number, top: number) {
    return !paragraphs.some(
      (p) =>
        p.top < top && p.bottom > top - S && p.left < right && p.right > left,
    );
  }
  let velocity = 0,
    land = 0;
  let edges: Edge[] = [],
    floor: Edge | undefined;
  let flight:
    | {
        fromX: number;
        fromY: number;
        to?: Edge;
        end: number;
        t: number;
        duration: number;
      }
    | undefined;
  const pick = <T>(list: T[]) => list[Math.floor(Math.random() * list.length)];
  function jump(to?: Edge) {
    const end = to ? clamp(x, to.left, to.right - S) : x;
    flight = {
      fromX: x,
      fromY: y,
      to,
      end,
      t: 0,
      duration: clamp(Math.hypot(end - x, y - (to?.top ?? H)) / 540, 0.4, 1.2),
    };
    floor = undefined;
  }
  let last = "",
    previousCard: Element | undefined;
  let trick: { kind: string; edge: Edge; side: number; t: number } | undefined;
  let puff = 0;
  function choose() {
    const targets = edges.filter((r) => r.el !== floor?.el);
    const near = targets.filter(
      (r) => Math.hypot(r.top - y, clamp(x, r.left, r.right - S) - x) < 350,
    );
    const cards = edges.filter((r) => r.el.hasAttribute("data-santa-hide"));
    const chimneys = edges.filter((r) =>
      r.el.hasAttribute("data-santa-chimney"),
    );
    const choices = [
      ...(targets.length ? Array(4).fill("jump") : []),
      ...(cards.length ? Array(4).fill("peek") : []),
      ...(chimneys.length ? ["chimney", "chimney"] : []),
      floor ? "fall" : "idle",
      "wave",
    ].filter((k) => k !== last);
    last = pick(choices);
    if (last === "jump") jump(pick(near.length ? near : targets));
    else if (last === "fall") jump();
    else if (last === "wave") wave();
    else if (last === "idle") {
      state = "idle";
      timer = rand(0.5, 1.8);
    } else {
      const edge =
        last === "chimney"
          ? pick(chimneys)
          : pick(
              cards.length > 1
                ? cards.filter((c) => c.el !== previousCard)
                : cards,
            );
      if (last === "peek") previousCard = edge.el;
      const side = pick([
        0,
        ...(edge.left > S && edge.bottom - edge.top > S ? [1] : []),
        ...(edge.right < W - S && edge.bottom - edge.top > S ? [2] : []),
      ]);
      trick = { kind: last, edge, side, t: 0 };
      jump(edge);
      flight!.end = (edge.left + edge.right - S) / 2;
    }
  }
  function resize() {
    W = root.clientWidth;
    H = root.clientHeight;
    const d = Math.min(
      devicePixelRatio || 1,
      Math.sqrt(12000000 / (W * H || 1)),
    );
    canvas.width = Math.round(W * d);
    canvas.height = Math.round(H * d);
    ctx!.setTransform(d, 0, 0, d, 0, 0);
    ctx!.imageSmoothingEnabled = false;
    x = clamp(x, 0, W - S);
    y = floor || flight ? Math.min(y, H) : H;
  }
  resize();
  x = dir === 1 ? 0 : Math.max(0, W - S);
  function wave() {
    state = "wave";
    timer = 1.3;
    sound.laugh();
  }
  function wake() {
    quiet = 0;
    if (state === "sleep") wave();
  }
  window.addEventListener("pointermove", wake, { signal, passive: true });
  window.addEventListener("resize", resize, { signal });
  hit.onclick = () => {
    quiet = 0;
    wave();
    popup.textContent = "Ho ho ho! ";
    const mute = document.createElement("button"),
      close = document.createElement("button");
    for (const b of [mute, close]) {
      b.tabIndex = -1;
      b.style.cssText =
        "font:12px monospace;cursor:pointer;margin:2px;padding:4px;background:white;border:1px solid";
    }
    mute.textContent = audible ? "Mute" : "Unmute";
    mute.onclick = (e) => {
      audible = sound.toggle(e);
      mute.textContent = audible ? "Mute" : "Unmute";
    };
    close.textContent = "Close";
    close.onclick = () => {
      try {
        localStorage.setItem(key, "1");
      } catch {}
      stop();
    };
    popup.append(mute, close);
    if (o.credit !== "off") {
      const link = document.createElement("a");
      link.textContent = "Made by Nikhil Sai Ankilla";
      link.href = "https://www.buymeacoffee.com/nikhilsaiankilla";
      link.tabIndex = -1;
      link.target = "_blank";
      link.rel = "noopener";
      link.style.cssText = "display:block;font-size:11px;color:inherit";
      popup.append(link);
    }
    show(motion.matches ? W - S : x, motion.matches ? H - S : y - S);
  };
  function step(dt: number) {
    time += dt;
    quiet += dt;
    timer -= dt;
    const map = scan(time, W, H);
    edges = [...map.values()].filter(
      (r) =>
        r.top >= S &&
        r.right - r.left >= S &&
        clearAbove(r.left, r.right, r.top),
    );
    function moved(r: Edge) {
      const now = map.get(r.el);
      return (
        !now ||
        now.top !== r.top ||
        now.left !== r.left ||
        now.right !== r.right ||
        !r.el.isConnected
      );
    }
    land = Math.max(0, land - dt);
    puff = Math.max(0, puff - dt);
    if (trick && !flight) {
      const a = trick,
        r = a.edge.el.getBoundingClientRect();
      if (
        !map.has(a.edge.el) ||
        r.bottom < 0 ||
        r.top > H ||
        !a.edge.el.isConnected
      ) {
        trick = undefined;
        jump();
        return;
      }
      const t = (a.t += dt),
        peek = a.kind === "peek";
      x = clamp((r.left + r.right - S) / 2, 0, W - S);
      y = r.top + S * Math.min(1, t * 2);
      if (peek && t > 0.5) {
        const amount = clamp(Math.min((t - 0.5) * 3, (3.9 - t) * 3), 0, 1);
        if (a.side) {
          x =
            a.side === 1
              ? r.left - S * 0.65 * amount
              : r.right - S + S * 0.65 * amount;
          y = r.top + S;
        } else y -= S * 0.68 * amount;
      }
      if (t > (peek ? 4 : 1.3)) {
        const others = edges.filter((e) => e.el !== a.edge.el);
        floor = peek ? map.get(a.edge.el) : pick(others);
        x = floor ? (floor.left + floor.right - S) / 2 : clamp(x, 0, W - S);
        y = floor?.top ?? H;
        if (!peek) puff = 0.5;
        trick = undefined;
        timer = 2;
      }
      return;
    }
    if ((floor && moved(floor)) || (flight?.to && moved(flight.to))) {
      trick = undefined;
      jump();
    }
    if (flight) {
      const f = flight,
        u = Math.min(1, (f.t += dt) / f.duration);
      x = clamp(f.fromX + (f.end - f.fromX) * u, 0, W - S);
      y = f.to
        ? f.fromY +
          (f.to.top - f.fromY) * u -
          4 * Math.min(60, f.to.top - S) * u * (1 - u)
        : f.fromY + (H - f.fromY) * u * u;
      if (u === 1) {
        floor = f.to;
        land = 0.25;
        flight = undefined;
        timer = rand(1, 3);
        state = "walk";
      }
      return;
    }
    if (quiet >= 20) state = "sleep";
    else if (timer <= 0) {
      if (state === "walk") {
        choose();
        return;
      } else {
        state = "walk";
        timer = rand(2, 5);
        if (Math.random() < 0.4) dir *= -1;
      }
    }
    if (state === "walk") {
      velocity += (dir * 72 * speed - velocity) * Math.min(1, dt * 13);
      x += velocity * dt;
      const lo = floor?.left ?? 0,
        hi = (floor?.right ?? W) - S;
      if (x <= lo || x >= hi) {
        dir = x <= lo ? 1 : -1;
        x = clamp(x, lo, hi);
      }
    }
  }
  function render(dt: number) {
    ctx!.clearRect(0, 0, W, H);
    const still = motion.matches;
    if (debug) {
      ctx!.strokeStyle = "#ec165e";
      ctx!.lineWidth = 2;
      for (const e of scan(time, W, H).values())
        ctx!.strokeRect(e.left, e.top, e.right - e.left, e.bottom - e.top);
    }
    if (still) gifts.clear();
    else gifts.update(dt, edges, light, riding ? undefined : { x, y: y - S });
    hit.hidden = !still && riding;
    if (hit.hidden) {
      fly.draw(dt, W, H, light, (x, y) => gifts.drop(edges, x, y));
      return;
    }
    const px = still ? Math.max(0, W - S) : Math.round(x),
      py = still ? H - S : Math.round(y - S);
    if (!still && !flight && !trick && !clearAbove(px, px + S, y)) {
      hit.hidden = true;
      return;
    }
    const phase = still
      ? 0
      : Math.floor(time * (state === "sleep" ? 1 : state === "idle" ? 2 : 9)) %
        4;
    const walk = state === "walk",
      sleep = state === "sleep";
    const mask = !still && trick && !flight ? trick : undefined;
    const top = py;
    let left = px,
      right = px + S,
      bottom = py + S;
    ctx!.save();
    if (!still && !mask) {
      const progress = flight ? flight.t / flight.duration : 0;
      const lift = Math.sin(Math.PI * progress);
      const base = flight
        ? flight.fromY + ((flight.to?.top ?? H) - flight.fromY) * progress
        : y;
      ctx!.fillStyle = "rgba(21,33,60,.14)";
      ctx!.beginPath();
      ctx!.ellipse(
        px + S / 2,
        base - 2,
        S * (0.34 - 0.15 * lift),
        scale,
        0,
        0,
        Math.PI * 2,
      );
      ctx!.fill();
      const stretch = 0.11 * lift - 0.16 * Math.sin(land * 4 * Math.PI);
      ctx!.translate(px + S / 2, y);
      ctx!.scale(1 - stretch, 1 + stretch);
      ctx!.translate(-px - S / 2, -y);
      if (land && !light)
        for (const sign of [-1, 1])
          for (let i = 0; i < 3; i++)
            draw(
              [".bb.", "bwwb"],
              px + S / 2 + sign * (0.6 - land + i * 0.05) * S,
              y - scale * (2 + i),
              Math.ceil(land * scale),
            );
    }
    if (mask) {
      const r = mask.edge.el.getBoundingClientRect();
      if (mask.kind === "peek" && mask.t > 0.5 && mask.side) {
        if (mask.side === 1) right = r.left;
        else left = r.right;
      } else bottom = r.top;
      ctx!.beginPath();
      ctx!.rect(
        left,
        top,
        Math.max(0, right - left),
        Math.max(0, bottom - top),
      );
      ctx!.clip();
    }
    draw(
      santa(walk || state === "wave" ? phase : 0, state === "wave", sleep),
      px,
      py + (walk ? 0 : (phase % 2) * scale),
      scale,
      mask?.side === 1 || (!mask && (still || dir < 0)),
    );
    if (mask?.kind === "peek" && mask.t > 0.5)
      for (const i of [4, 16])
        draw(
          [".kk.", "krrk", "kwwk", ".kk."],
          px + i * scale,
          py + 12 * scale,
          scale,
        );
    ctx!.restore();
    if (puff && !still && !light)
      for (let i = 0; i < 10; i++) {
        const radius = (0.6 - puff) * S;
        draw(
          [".ww.", "wwww", ".bb."],
          px + S / 2 + Math.cos(i * 2) * radius,
          y - 10 + Math.sin(i * 2) * radius,
          Math.ceil(puff * scale),
        );
      }
    if (sleep && !still)
      draw(
        ["ggg", "..g", ".g.", "g..", "ggg"],
        px + S / 2,
        py - 7 * scale - phase * scale,
        scale,
      );
    hit.style.width = Math.max(0, right - left) + "px";
    hit.style.height = Math.max(0, bottom - top) + "px";
    hit.style.transform = "translate(" + left + "px," + top + "px)";
  }
  function stop() {
    clearTimeout(hideTimer);
    cancelAnimationFrame(raf);
    abort.abort();
    root.remove();
    delete host[guard];
  }
  function loop(now: number) {
    if (signal.aborted) return;
    const delta = prev ? (now - prev) / 1000 : 0;
    prev = now;
    bad =
      delta > 0.045
        ? bad + Math.min(delta, 0.25)
        : Math.max(0, bad - delta * 2);
    if (bad >= 3) {
      if (light) {
        stop();
        return;
      }
      light = true;
      bad = 0;
    }
    if (!motion.matches) {
      riding = fly.advance(Math.min(delta, 0.08));
      if (!riding) step(Math.min(delta, 0.08));
    }
    render(Math.min(delta, 0.08));
    if (!motion.matches && !signal.aborted) raf = requestAnimationFrame(loop);
  }
  function resume() {
    cancelAnimationFrame(raf);
    prev = 0;
    if (!document.hidden) raf = requestAnimationFrame(loop);
  }
  document.addEventListener("visibilitychange", resume, { signal });
  motion.addEventListener("change", resume, { signal });
  window.addEventListener(
    "resize",
    () => {
      if (motion.matches) resume();
    },
    { signal },
  );
  resume();
  return { stop, resume, root };
}
type Config = Partial<
  Record<
    | "size"
    | "speed"
    | "start"
    | "sound"
    | "sleighInterval"
    | "giftMessage"
    | "giftLink"
    | "giftFrequency"
    | "maxGifts"
    | "credit",
    string | number
  >
>;
declare global {
  interface Window {
    SantaRoam: {
      start: () => void;
      destroy: () => void;
      stop: () => void;
      setConfig: (patch: Config) => void;
      debug: boolean;
    };
  }
}
function boot() {
  if (
    host[guard] ||
    document.getElementById("santa-roam") ||
    ("SantaRoam" in window && host[guard] !== false)
  )
    return;
  let instance: ReturnType<typeof mount>;
  function start() {
    if (window.SantaRoam !== api) return;
    if (
      host[guard] ||
      document.getElementById("santa-roam") ||
      !window.ResizeObserver ||
      !window.IntersectionObserver
    )
      return;
    instance = mount(options);
    if (instance) host[guard] = true;
  }
  function stop() {
    if (instance?.root.isConnected) instance.stop();
    instance = undefined;
  }
  const api = {
    start,
    stop,
    destroy() {
      stop();
      if (window.SantaRoam === api) host[guard] = false;
    },
    setConfig(patch: Config) {
      for (const [k, v] of Object.entries(patch))
        if (typeof v === "string" || typeof v === "number")
          options[k] = String(v);
      stop();
      start();
    },
    get debug() {
      return debug;
    },
    set debug(value: boolean) {
      debug = !!value;
      if (instance?.root.isConnected) instance.resume();
    },
  };
  Object.assign(window, { SantaRoam: api });
  try {
    if (localStorage.getItem(key)) return;
  } catch {}
  start();
}
if (document.body) boot();
else document.addEventListener("DOMContentLoaded", boot, { once: true });
