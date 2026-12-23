<script lang="ts" module>
  import type { PageHeadText } from "@glimstone/core";
  import type { Snippet } from "svelte";

  export interface PageHeadProps {
    /** The page's name. */
    title: string;
    /** The app's logo, on a page the navigation leads to: an inline `<svg>` or an address. */
    logo?: string | Snippet;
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
    settingsGlyph?: Snippet;
    /** Attributes for the gear, such as a data hook. */
    settingsAttrs?: Record<string, string>;
    /** Whether the window shows the sidebar. Left out, it follows the window's width, from 48rem on. */
    sidebar?: boolean;
    /** The names of the two buttons, in the app's language; componentText(lang).pageHead. */
    text?: PageHeadText;
    /** The page's own tools before the gear, as IconButtons. */
    children?: Snippet;
  }
</script>

<script lang="ts">
  import { DESKTOP_QUERY, headPress, mediaMatches, PAGE_HEAD_TEXT, subscribeMedia } from "@glimstone/core";
  import { glyphFor, IconBack } from "./glyphs.js";
  import IconButton from "./IconButton.svelte";
  import InfoBubble from "./InfoBubble.svelte";

  // The head of a page in a window without the sidebar: the app's logo or the
  // way back, the title, the page's tools and the gear, every button a bare
  // glyph. Beside a sidebar the navigation names the page already, so there only
  // a screen reader hears the title.
  let { title, logo, hint, line, lineTone, onBack, backHref, onSettings, settingsHref, settingsGlyph, settingsAttrs, sidebar, text = PAGE_HEAD_TEXT, children }: PageHeadProps = $props();

  let media = $state(mediaMatches(DESKTOP_QUERY));
  $effect(() => subscribeMedia(DESKTOP_QUERY, () => (media = mediaMatches(DESKTOP_QUERY))));
  const wide = $derived(sidebar ?? media);
  const gear = $derived(!!(onSettings || settingsHref));
</script>

{#snippet noGlyph()}{/snippet}

{#if wide}
  <h1 data-glim="PageHead" class="glim-sr-only">{title}</h1>
{:else}
  <header data-glim="PageHead" class="glim-page-head">
    {#if onBack || backHref}
      <IconButton tip={text.back} glyph={IconBack} href={backHref} onclick={headPress(onBack)} />
    {:else if typeof logo === "string"}
      <img class="glim-page-head-mark" src={logo} alt="" draggable="false" />
    {:else if logo}
      <span class="glim-page-head-mark" aria-hidden="true">{@render logo()}</span>
    {/if}
    <div class="glim-page-head-text">
      <div class="glim-page-head-name">
        <h1 class="glim-page-head-title">{title}</h1>
        {#if hint}<InfoBubble tip={hint} />{/if}
      </div>
      {#if line}<p class="glim-page-head-line" data-tone={lineTone}>{line}</p>{/if}
    </div>
    {#if children || gear}
      <div class="glim-page-head-tools">
        {@render children?.()}
        {#if gear}<IconButton {...settingsAttrs} tip={text.settings} glyph={settingsGlyph ?? glyphFor("settings") ?? noGlyph} href={settingsHref} onclick={headPress(onSettings)} />{/if}
      </div>
    {/if}
  </header>
{/if}
