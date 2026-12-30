import { useId, type ReactNode } from "react";
import { Selector, type SelectorItem } from "./Selector.tsx";

// Splits what a window holds over a strip of tabs, the strip on top and the
// open tab's fields under it. The open tab keeps a least height, so the window
// stays put when a short tab follows a long one. What a tab is about goes into
// the window's own `hint`, which changes with it.
export interface WindowTabsProps<V extends string = string> {
  items: SelectorItem<V>[];
  /** The strip's name for a screen reader, such as "Server settings". */
  label: string;
  value: V;
  onChange: (value: V) => void;
  /** What the open tab holds. */
  children?: ReactNode;
}

export function WindowTabs<V extends string = string>({ items, label, value, onChange, children }: WindowTabsProps<V>) {
  const panel = useId();
  return (
    <div data-glim="WindowTabs" className="glim-window-tabs">
      <Selector items={items} label={label} value={value} onChange={onChange} equalWidth hueOffset={0} panelId={panel} />
      <div id={panel} role="tabpanel" aria-label={items.find((it) => it.id === value)?.label} className="glim-window-tab">
        {children}
      </div>
    </div>
  );
}
