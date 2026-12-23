import type { ReactNode } from "react";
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
  logo?: string | ReactNode;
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
  settingsGlyph?: ReactNode;
  /** Attributes for the gear, such as a data hook. */
  settingsAttrs?: Record<string, string>;
  /** Whether the window shows the sidebar. Left out, it follows the window's width, from 48rem on. */
  sidebar?: boolean;
  /** The names of the two buttons, in the app's language; componentText(lang).pageHead. */
  text?: PageHeadText;
  /** The page's own tools before the gear, as IconButtons. */
  children?: ReactNode;
}

export function PageHead({ title, logo, hint, line, lineTone, onBack, backHref, onSettings, settingsHref, settingsGlyph, settingsAttrs, sidebar, text = PAGE_HEAD_TEXT, children }: PageHeadProps) {
  const media = useMedia(DESKTOP_QUERY);
  if (sidebar ?? media) {
    return (
      <h1 data-glim="PageHead" className="glim-sr-only">
        {title}
      </h1>
    );
  }
  const back = !!(onBack || backHref);
  const gear = !!(onSettings || settingsHref);
  return (
    <header data-glim="PageHead" className="glim-page-head">
      {back ? (
        <IconButton tip={text.back} glyph={<IconBack />} href={backHref} onClick={headPress(onBack)} />
      ) : typeof logo === "string" ? (
        <img className="glim-page-head-mark" src={logo} alt="" draggable={false} />
      ) : (
        logo && (
          <span className="glim-page-head-mark" aria-hidden="true">
            {logo}
          </span>
        )
      )}
      <div className="glim-page-head-text">
        <div className="glim-page-head-name">
          <h1 className="glim-page-head-title">{title}</h1>
          {hint && <InfoBubble tip={hint} />}
        </div>
        {line && (
          <p className="glim-page-head-line" data-tone={lineTone}>
            {line}
          </p>
        )}
      </div>
      {(children || gear) && (
        <div className="glim-page-head-tools">
          {children}
          {gear && <IconButton {...settingsAttrs} tip={text.settings} glyph={settingsGlyph ?? glyphFor("settings")} href={settingsHref} onClick={headPress(onSettings)} />}
        </div>
      )}
    </header>
  );
}
