<script lang="ts" module>
  import type { Snippet } from "svelte";
  import type { NoticeText } from "@glimstone/core";

  export interface UnavailableNoticeProps {
    /** One line saying what is unavailable. Already translated. */
    title: string;
    /**
     * Why, and ideally what would change it. Already translated. A snippet lets
     * a caller mark up a hostname or a path inside it.
     */
    reason: string | Snippet;
    /**
     * A control for what somebody can do from here, such as opening the setting
     * that fixes the cause. Never the control that was refused.
     */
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

  // What a card shows in place of a control when the environment forbids what the
  // control would do, such as a passkey on a bare IP address or an untrusted
  // certificate, where WebAuthn refuses the exchange. See "The second way in
  // (second factor and passkey)" in the design language.
  //
  // Every string is a prop and arrives translated; a server's verdict travels as a
  // boolean, never as the sentence shown here. It is a paragraph rather than an
  // info bubble because there is no control to hang a bubble off. It is a Notice
  // on the warn wash with a title, and dismisses the same way.
  let { title, reason, action, onDismiss, text }: UnavailableNoticeProps = $props();
  const words = $derived({ ...NOTICE_TEXT, ...text });
</script>

<div {@attach leaveInPlace} data-glim="UnavailableNotice" data-glim-title={title} class="glim-notice">
  <p class="glim-notice-title">{title}</p>
  <p class="glim-notice-reason">{#if typeof reason === "string"}{reason}{:else}{@render reason()}{/if}</p>
  {#if action}<div class="glim-notice-action">{@render action()}</div>{/if}
  {#if onDismiss}
    <button type="button" onclick={() => onDismiss?.()} aria-label={words.dismiss} class="glim-btn-bare glim-notice-dismiss">
      <MarkSvg mark={MARKS.dismiss} />
    </button>
  {/if}
</div>
