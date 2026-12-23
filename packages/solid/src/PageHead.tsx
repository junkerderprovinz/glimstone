import { children, mergeProps, Show, type JSX } from "solid-js";
import { DESKTOP_QUERY, headPress, PAGE_HEAD_TEXT, type PageHeadText } from "@glimstone/core";
import { glyphFor, IconBack } from "./glyphs.tsx";
import { IconButton } from "./IconButton.tsx";
import { InfoBubble } from "./InfoBubble.tsx";
import { useMedia } from "./useMedia.ts";

// The head of a page in a window without the sidebar: the app's logo or the
// way back, the title, the page's tools and the gear, every button a bare
// glyph. Beside a sidebar the navigation names the page already, so there only
// a screen reader hears the title.

export interface PageHeadProps {
  /** The page's name. */
  title: string;
  /** The app's logo, on a page the navigation leads to: an inline `<svg>` or an address. */
  logo?: string | JSX.Element;
  /** What the page is for, drawn as an "(i)" beside the title. */
  hint?: string;
  /** A line under the title, such as when the app last synced. */
  line?: string;
  /** Sets the line in the warning colour, or in the fault colour with "fail". */
  lineTone?: "warn" | "fail";
  /** Goes back to the page before. The back button takes the logo's place. */
  onBack?: () => void;
  /** The address the back button leads to, which makes it a link. */
  backHref?: string;
  /** Opens the settings from the gear at the head's end. */
  onSettings?: () => void;
  /** The address of the settings, which makes the gear a link. */
  settingsHref?: string;
  /** The gear. Left out, it is what the app's glyph resolver gives for "settings". */
  settingsGlyph?: JSX.Element;
  /** Attributes for the gear, such as a data hook. */
  settingsAttrs?: Record<string, string>;
  /** Whether the window shows the sidebar. Left out, it follows the window's width, from 48rem on. */
  sidebar?: boolean;
  /** The names of the two buttons, in the app's language; componentText(lang).pageHead. */
  text?: PageHeadText;
  /** The page's own tools before the gear, as IconButtons. */
  children?: JSX.Element;
}

export function PageHead(props: PageHeadProps) {
  const merged = mergeProps({ text: PAGE_HEAD_TEXT }, props);
  const media = useMedia(DESKTOP_QUERY);
  const wide = () => merged.sidebar ?? media();
  const logo = children(() => (typeof merged.logo === "string" ? undefined : merged.logo));
  const tools = children(() => merged.children);
  const back = () => !!(merged.onBack || merged.backHref);
  const gear = () => !!(merged.onSettings || merged.settingsHref);
  return (
    <Show
      when={!wide()}
      fallback={
        <h1 data-glim="PageHead" class="glim-sr-only">
          {merged.title}
        </h1>
      }
    >
      <header data-glim="PageHead" class="glim-page-head">
        <Show
          when={back()}
          fallback={
            <Show
              when={typeof merged.logo === "string"}
              fallback={
                <Show when={logo()}>
                  <span class="glim-page-head-mark" aria-hidden="true">
                    {logo()}
                  </span>
                </Show>
              }
            >
              <img class="glim-page-head-mark" src={merged.logo as string} alt="" draggable="false" />
            </Show>
          }
        >
          <IconButton tip={merged.text.back} glyph={<IconBack />} href={merged.backHref} onClick={headPress(merged.onBack)} />
        </Show>
        <div class="glim-page-head-text">
          <div class="glim-page-head-name">
            <h1 class="glim-page-head-title">{merged.title}</h1>
            <Show when={merged.hint}>{(hint) => <InfoBubble tip={hint()} />}</Show>
          </div>
          <Show when={merged.line}>
            <p class="glim-page-head-line" data-tone={merged.lineTone}>
              {merged.line}
            </p>
          </Show>
        </div>
        <Show when={tools() || gear()}>
          <div class="glim-page-head-tools">
            {tools()}
            <Show when={gear()}>
              <IconButton {...merged.settingsAttrs} tip={merged.text.settings} glyph={merged.settingsGlyph ?? glyphFor("settings")} href={merged.settingsHref} onClick={headPress(merged.onSettings)} />
            </Show>
          </div>
        </Show>
      </header>
    </Show>
  );
}
