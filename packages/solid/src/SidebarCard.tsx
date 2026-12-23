import { mergeProps, Show, type JSX } from "solid-js";
import { DESKTOP_QUERY, SIDEBAR_CARD_TEXT, type SidebarCardText } from "@glimstone/core";
import { Button } from "./Button.tsx";
import { Card } from "./Card.tsx";
import { FieldRow } from "./FieldRow.tsx";
import { Pill } from "./Pill.tsx";
import { Toggle } from "./Toggle.tsx";
import { useMedia } from "./useMedia.ts";

// The switch that gives a module's page an entry in the sidebar, at the top of
// its settings. Without that entry the page follows right here, as it does in
// a window too narrow for the sidebar, where there is no switch to draw.

export interface SidebarCardProps {
  /** Whether the page has an entry of its own in the sidebar. */
  checked: boolean;
  /** Called with the flipped value when the switch is pressed. */
  onChange: (next: boolean) => void;
  /** The page's name. Its row stands under the switch while there is something to show in it. */
  name: string;
  /** What the switch does, drawn as an "(i)" beside it. */
  hint?: string;
  /** A figure in the page's row, such as how many entries the page has. */
  value?: string | number;
  /** Goes to the page. Open stands in the page's row while the page is in the sidebar. */
  onOpen?: () => void;
  /** Whether the window shows the sidebar. Left out, it follows the window's width, from 48rem on. */
  sidebar?: boolean;
  /** The card's position in the rainbow, counted over the cards on the page. */
  hueIndex?: number;
  /** The component's words, in the app's language; componentText(lang).sidebarCard. */
  text?: SidebarCardText;
  /** Further rows of the card. */
  rows?: JSX.Element;
  /** The page itself, which follows the card while the page has no entry in the sidebar. */
  children?: JSX.Element;
}

export function SidebarCard(props: SidebarCardProps) {
  const merged = mergeProps({ text: SIDEBAR_CARD_TEXT }, props);
  const media = useMedia(DESKTOP_QUERY);
  const wide = () => merged.sidebar ?? media();
  const open = () => merged.checked && !!merged.onOpen;
  return (
    <>
      <Show when={wide()}>
        <Card data-glim="SidebarCard" title={merged.text.title} hueIndex={merged.hueIndex}>
          <FieldRow label={merged.text.label} hint={merged.hint}>
            <Toggle checked={merged.checked} onChange={merged.onChange} />
          </FieldRow>
          <Show when={merged.value !== undefined || open()}>
            <FieldRow label={merged.name}>
              <Show when={merged.value !== undefined}>
                <Pill class="glim-num">{merged.value}</Pill>
              </Show>
              <Show when={open()}>
                <Button label={merged.text.open} labelKey="open" onClick={() => merged.onOpen?.()} />
              </Show>
            </FieldRow>
          </Show>
          {merged.rows}
        </Card>
      </Show>
      <Show when={!wide() || !merged.checked}>{merged.children}</Show>
    </>
  );
}
