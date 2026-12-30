import { createUniqueId, type JSX } from "solid-js";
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
  children?: JSX.Element;
}

export function WindowTabs<V extends string = string>(props: WindowTabsProps<V>) {
  const panel = createUniqueId();
  return (
    <div data-glim="WindowTabs" class="glim-window-tabs">
      <Selector items={props.items} label={props.label} value={props.value} onChange={props.onChange} equalWidth hueOffset={0} panelId={panel} />
      <div id={panel} role="tabpanel" aria-label={props.items.find((it) => it.id === props.value)?.label} class="glim-window-tab">
        {props.children}
      </div>
    </div>
  );
}
