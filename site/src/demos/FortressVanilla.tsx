import { useEffect, useRef } from "react";
import "../../../packages/core/vanilla/fortress-card.css";
import "../../../packages/core/vanilla/fortress-card.js";

declare global {
  interface Window {
    GlimFortressCard: { mount: (el: HTMLElement, adapter: unknown, opts: unknown) => { destroy: () => void } };
  }
}

// Only this frame is React; the card inside is drawn by plain DOM code, the
// adapter answers from memory as a plugin's server would.
const members = [
  { id: "m-bravo", app: "bravo", name: "Bravo", device: "Atlas", form: "container", version: "4.2.0", online: true },
  { id: "m-delta", app: "delta", name: "Delta", device: "Atlas", form: "plugin", version: "1.0.0", online: true, relay: true },
];

// The docs have no Unraid to style the card's buttons, so the card shows the
// theme plugin's look, which is GlimStone's, its tokens taken from the page.
const THEME: Record<string, string> = {
  "--tt-accent": "var(--accent)",
  "--tt-accent-text": "var(--accent-contrast)",
  "--tt-accent-ink": "var(--accent-ink)",
  "--tt-text": "var(--stone-text)",
  "--tt-text-dim": "var(--stone-text-sub)",
  "--tt-text-chip": "var(--stone-text)",
  "--tt-fm-card": "var(--stone-surface)",
  "--tt-fm-btn": "var(--stone-surface2)",
  "--tt-chip": "var(--stone-surface2)",
  "--tt-ok-ink": "var(--status-ok-text)",
  "--tt-warn-ink": "var(--status-warn-text)",
  "--tt-err-ink": "var(--status-fail-text)",
  "--tt-err": "var(--status-fail-solid)",
  "--tt-err-fg": "var(--stone-surface)",
  "--tt-radius-card": "var(--radius-card)",
  "--tt-radius-control": "var(--radius-control)",
  "--tt-radius-pill": "var(--radius-pill)",
  "--tt-elev-1": "var(--elevation-raised)",
};

// A line of the app's own, as a plugin keeps one for what its own work does while it is out.
const hints = [{ text: "Alpha keeps its own keys only. If the fortress has a new phrase, enter it here.", tone: "quiet", action: { label: "Enter phrase again", join: true } }];

export default function FortressVanilla() {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = document.documentElement;
    root.classList.add("tt-popups-on");
    for (const [name, value] of Object.entries(THEME)) root.style.setProperty(name, value);
    let state: Record<string, unknown> = { joined: false };
    const later = <T,>(v: T) => new Promise<T>((done) => setTimeout(() => done(v), 120));
    const adapter = {
      load: () => later(state),
      join: (words: string[]) =>
        words[0] === "wrong"
          ? Promise.reject({ code: "phrase" })
          : words[0] === "shut"
            ? Promise.reject({ code: "closedUntilNewPhrase" })
            : later((state = { joined: true, device: "Atlas", members, removed: [], hints })),
      leave: () => later((state = { joined: false })),
      stepOut: () => later((state = { ...state, steppedOut: true, members: [] })),
      rejoin: () => later((state = { joined: true, device: "Atlas", members, removed: [], hints })),
      remove: (id: string) => {
        const gone = members.find((m) => m.id === id)!;
        state = { ...state, members: (state.members as typeof members).filter((m) => m.id !== id), removed: [gone] };
        return later(state);
      },
      status: () =>
        later({
          report: { state: "ok", needsYou: [], work: [{ title: "Checking images", progress: 0.4 }], next: [{ title: "Next check", at: "04:00" }] },
          log: [{ at: "20:10", level: "info", text: "Checked 14 containers" }],
        }),
    };
    const card = window.GlimFortressCard.mount(box.current!, adapter, { lang: "en", app: { id: "demo-alpha", name: "Alpha" } });
    return () => {
      card.destroy();
      localStorage.removeItem("glim-fortress-others-demo-alpha");
      root.classList.remove("tt-popups-on");
      for (const name of Object.keys(THEME)) root.style.removeProperty(name);
    };
  }, []);
  return <div ref={box} style={{ maxWidth: 760 }} />;
}
