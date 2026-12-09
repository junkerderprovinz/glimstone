// Puts a Zag machine's props on an element, as `spreadProps` from
// @zag-js/vanilla does, without its branch that writes a `children` prop as
// HTML. No machine the core mounts hands one in, and that branch alone keeps a
// browser extension's linter from passing the plugin bundle.

const previous = new WeakMap<Element, Record<string, unknown>>();
const ASSIGNED = new Set(["value", "checked", "selected"]);
const SVG_CASED = new Set(["viewBox", "preserveAspectRatio", "clipPath", "clipRule", "fillRule", "strokeWidth", "strokeLinecap", "strokeLinejoin", "strokeDasharray", "strokeDashoffset", "strokeMiterlimit"]);

type Listener = (e: Event) => void;

const attrName = (node: Element, name: string) =>
  (node.tagName === "svg" || node.namespaceURI === "http://www.w3.org/2000/svg") && SVG_CASED.has(name) ? name : name.toLowerCase();

const cssName = (key: string) => (key.startsWith("--") ? key : key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`));

function applyStyle(node: Element, before: unknown, next: unknown): void {
  if (typeof next === "string") {
    node.setAttribute("style", next);
    return;
  }
  if (next == null && typeof before === "string") {
    node.removeAttribute("style");
    return;
  }
  const style = (node as HTMLElement).style;
  if (!style) return;
  const was = (before ?? {}) as Record<string, unknown>;
  const now = (next ?? {}) as Record<string, unknown>;
  for (const key in was) if (now[key] == null) style.removeProperty(cssName(key));
  for (const key in now) {
    const value = now[key];
    if (value == null) style.removeProperty(cssName(key));
    else style.setProperty(cssName(key), String(value));
  }
}

export function spreadProps(node: Element, attrs: Record<string, unknown>): void {
  const old = previous.get(node) ?? {};
  const isEvent = (key: string) => key.startsWith("on");

  for (const key in old) {
    if (attrs[key] != null) continue;
    if (key === "class") node.className = "";
    else if (key === "style") applyStyle(node, old[key], undefined);
    else if (ASSIGNED.has(key)) (node as unknown as Record<string, unknown>)[key] = "";
    else if (!isEvent(key)) node.removeAttribute(attrName(node, key));
  }
  for (const key of Object.keys(old).filter(isEvent)) node.removeEventListener(key.slice(2).toLowerCase(), old[key] as Listener);
  for (const key of Object.keys(attrs).filter(isEvent)) node.addEventListener(key.slice(2).toLowerCase(), attrs[key] as Listener);

  for (const key of Object.keys(attrs)) {
    if (isEvent(key)) continue;
    const value = attrs[key];
    if (value === old[key]) continue;
    if (key === "class") node.className = (value as string) ?? "";
    else if (key === "style") applyStyle(node, old[key], value);
    else if (ASSIGNED.has(key)) (node as unknown as Record<string, unknown>)[key] = value ?? "";
    else if (typeof value === "boolean" && !key.includes("aria-")) node.toggleAttribute(attrName(node, key), value);
    else if (value != null) node.setAttribute(attrName(node, key), String(value));
    else node.removeAttribute(attrName(node, key));
  }
  previous.set(node, attrs);
}
