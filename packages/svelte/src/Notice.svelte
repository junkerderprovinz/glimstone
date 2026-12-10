<script lang="ts" module>
  import type { Snippet } from "svelte";
  import type { NoticeText, NoticeTone } from "@glimstone/core";

  export type { NoticeText, NoticeTone } from "@glimstone/core";

  export interface NoticeProps {
    /** The state hue it lies on (rule 4). */
    tone?: NoticeTone;
    /** What it says, a sentence or two, already translated. A snippet lets a caller mark up a path or a link inside it. */
    children: Snippet;
    /** One button for what somebody can do about it, such as opening the setting it is about. */
    action?: Snippet;
    /** Draws the cross that dismisses the notice, and runs when it is pressed. */
    onDismiss?: () => void;
    /** The cross's name, `componentText(lang).notice` for the app's language. */
    text?: Partial<NoticeText>;
  }
</script>

<script lang="ts">
  import { leaveInPlace, MARKS, NOTICE_TEXT } from "@glimstone/core";
  import MarkSvg from "./MarkSvg.svelte";

  // A sentence inside a card on the soft wash of a state hue, such as "No
  // sign-in password is set", with one button under it at most. See "Notices"
  // in the design language.
  //
  // With onDismiss its first line ends in a cross. The app takes the notice away
  // when the cross is pressed, and useDismissed keeps it away on the device.
  // Taken away, it folds and what stood under it moves up.
  let { tone = "neutral", children, action, onDismiss, text }: NoticeProps = $props();
  const words = $derived({ ...NOTICE_TEXT, ...text });
</script>

<div {@attach leaveInPlace} data-glim="Notice" class={`glim-notice glim-notice--${tone}`}>
  <p class="glim-notice-text">{@render children()}</p>
  {#if action}<div class="glim-notice-action">{@render action()}</div>{/if}
  {#if onDismiss}
    <button type="button" onclick={() => onDismiss?.()} aria-label={words.dismiss} class="glim-btn-bare glim-notice-dismiss">
      <MarkSvg mark={MARKS.dismiss} />
    </button>
  {/if}
</div>
