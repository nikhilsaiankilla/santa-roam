export type Edge = {
  el: Element;
  left: number;
  right: number;
  top: number;
  bottom: number;
};
export function platforms(
  root: HTMLElement,
  signal: AbortSignal,
  paragraphs: DOMRect[],
) {
  const visible = new Map<Element, Edge>();
  let dirty = true,
    next = 0;
  let cursor: TreeWalker | undefined;
  const seen = new Set<Element>();
  function refresh() {
    dirty = true;
  }
  const resize = new ResizeObserver(refresh);
  const intersection = new IntersectionObserver((entries) => {
    if (entries.some((e) => !e.isIntersecting)) refresh();
  });
  const mutations = new MutationObserver((records) => {
    if (records.some((r) => r.target !== root)) refresh();
  });
  mutations.observe(document.body, {
    childList: true,
    attributes: true,
    subtree: true,
    attributeFilter: [
      "style",
      "class",
      "hidden",
      "data-santa-land",
      "data-santa-hide",
      "data-santa-ignore",
      "data-santa-gift",
      "data-santa-chimney",
    ],
  });
  window.addEventListener("scroll", refresh, {
    capture: true,
    passive: true,
    signal,
  });
  window.addEventListener("resize", refresh, { signal });
  signal.addEventListener("abort", () => {
    resize.disconnect();
    intersection.disconnect();
    mutations.disconnect();
  });
  return (time: number, W: number, H: number) => {
    if (!cursor && dirty && time >= next) {
      dirty = false;
      next = time + 0.18;
      seen.clear();
      paragraphs.length = 0;
      cursor = document.createTreeWalker(
        document.body,
        NodeFilter.SHOW_ELEMENT,
        {
          acceptNode(el) {
            return el === root ||
              (el as Element).matches(
                "[data-santa-ignore],script,style,template,svg",
              )
              ? NodeFilter.FILTER_REJECT
              : NodeFilter.FILTER_ACCEPT;
          },
        },
      );
    }
    if (cursor) {
      // Split large pages across frames so a scroll never scans the whole document at once.
      let remaining = 400;
      if (!document.body.closest("[data-santa-ignore]"))
        while (cursor.nextNode()) {
          const el = cursor.currentNode as HTMLElement;
          if (--remaining === 0) {
            cursor.previousNode();
            return visible;
          }
          const r = el.getBoundingClientRect();
          if (
            r.bottom <= 0 ||
            r.top >= H ||
            r.right <= 0 ||
            r.left >= W ||
            !r.height ||
            !r.width
          )
            continue;
          if (el.matches("p") && r.bottom > 0) paragraphs.push(r);
          if (r.top < 0 || el.closest("p,label,input,select,textarea"))
            continue;
          const explicit = el.matches(
            "[data-santa-land],[data-santa-gift],[data-santa-chimney],[data-santa-hide],h1,h2,h3,h4,h5,h6,nav,button,img,[role=navigation],[role=button]",
          );
          if (!explicit && (r.width < 90 || r.height < 44)) continue;
          const css = getComputedStyle(el);
          if (
            css.visibility !== "visible" ||
            css.opacity === "0" ||
            (!explicit &&
              css.boxShadow === "none" &&
              !parseFloat(css.borderTopWidth) &&
              !parseFloat(css.borderLeftWidth) &&
              !parseFloat(css.borderRightWidth) &&
              !parseFloat(css.borderBottomWidth))
          )
            continue;
          seen.add(el);
          if (!visible.has(el)) {
            resize.observe(el);
            intersection.observe(el);
          }
          visible.set(el, {
            el,
            left: Math.max(0, r.left),
            right: Math.min(W, r.right),
            top: r.top,
            bottom: r.bottom,
          });
        }
      cursor = undefined;
      for (const el of visible.keys())
        if (!seen.has(el)) {
          visible.delete(el);
          resize.unobserve(el);
          intersection.unobserve(el);
        }
    }
    return visible;
  };
}
