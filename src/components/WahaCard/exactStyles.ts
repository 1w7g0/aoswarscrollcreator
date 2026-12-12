/**
 * html-to-image copies each element's computed style onto its clone. When the browser's computed style has no
 * `cssText` (Chrome), it falls back to a per-property copy that shrinks every font size to `floor(px) - 0.1`
 * (17.6px becomes 16.9px). Exported text then comes out ~4% narrower than on screen, wraps into fewer lines,
 * and the boxes (whose heights are copied from the on-screen layout) are left with empty space at the bottom.
 *
 * While `run` executes, computed styles report a `cssText`, so html-to-image takes its exact-copy path instead.
 */
export async function withExactStyles<T>(run: () => Promise<T>): Promise<T> {
  const original = window.getComputedStyle;
  window.getComputedStyle = ((el: Element, pseudo?: string | null) => {
    const style = original.call(window, el, pseudo);
    return new Proxy(style, {
      get(target, key) {
        if (key === "cssText") {
          let text = "";
          for (let i = 0; i < target.length; i++) {
            const name = target[i];
            text += `${name}:${target.getPropertyValue(name)};`;
          }
          return text;
        }
        const value = Reflect.get(target, key, target);
        return typeof value === "function" ? value.bind(target) : value;
      },
    });
  }) as typeof window.getComputedStyle;
  try {
    return await run();
  } finally {
    window.getComputedStyle = original;
  }
}
