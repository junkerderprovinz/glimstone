<script lang="ts" module>
  export interface CoffeeDialogProps {
    /** `https://buymeacoffee.com/widget/page/<handle>` with its query. */
    widgetUrl: string;
    text: {
      title: string;
      /** The app's appeal, the same in every giving window. */
      appeal: string;
      /** One sentence: the payment happens at BMAC, and no account is needed. */
      intro: string;
      closeLabel: string;
    };
    onClose: () => void;
    /** The window's own card, bound with `bind:ref`, for the app's Escape handling and focus trap. */
    ref?: HTMLDivElement | null;
  }
</script>

<script lang="ts">
  import { COFFEE_LOGO_SVG } from "@glimstone/core/appMarks";
  import BrandMark from "./BrandMark.svelte";
  import Button from "./Button.svelte";
  import { IconClose } from "./glyphs.js";
  import WindowLead from "./WindowLead.svelte";

  // The window for Buy Me a Coffee: the maker's own BMAC widget inside a house
  // window, so a donor pays without leaving the app.
  //
  // The widget page is the one BMAC page that allows framing; the profile page
  // answers X-Frame-Options: SAMEORIGIN. It keeps BMAC's look and every feature
  // BMAC offers there, card and wallet payments included. Mount the window only
  // while it is open, so nothing from BMAC loads before somebody asks for it.
  let { widgetUrl, text, onClose, ref = $bindable(null) }: CoffeeDialogProps = $props();
</script>

<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
<div
  class="glim-modal-backdrop"
  onclick={(e) => {
    if (e.target === e.currentTarget) onClose();
  }}
>
  <!-- As tall as the screen allows less a margin: BMAC's payment step is about
       1200px, and every pixel here is scrolling a donor is spared. -->
  <div
    data-glim="CoffeeDialog"
    data-glim-title={text.title}
    bind:this={ref}
    tabindex={-1}
    role="dialog"
    aria-modal="true"
    aria-labelledby="coffee-title"
    class="glim-modal-card glim-window glim-window--picture glim-modal-card--tall"
  >
    <WindowLead id="coffee-title" named title={text.title} sub={text.appeal} hint={text.intro}>
      {#snippet picture()}
        <span class="glim-window-logo glim-window-logo--wordmark glim-tile-coffee"><BrandMark svg={COFFEE_LOGO_SVG} /></span>
      {/snippet}
    </WindowLead>

    <div class="glim-give-body">
      <div class="glim-give-frame">
        <iframe src={widgetUrl} title={text.title} allow="payment" class="glim-give-iframe"></iframe>
      </div>
    </div>

    <div class="glim-modal-foot">
      <Button label={text.closeLabel} labelKey="common.close" glyph={IconClose} tone="neutral" onClick={onClose} />
    </div>
  </div>
</div>
