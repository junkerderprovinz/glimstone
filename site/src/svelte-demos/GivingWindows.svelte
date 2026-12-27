<script lang="ts">
  import type { GiveFrequency } from "@glimstone/core";
  import { Button, CoffeeDialog, PaypalDialog, Selector, useDialogKeys, type PaypalSelectorProps } from "@glimstone/svelte";
  import { COFFEE_TEXT, COFFEE_WIDGET, PAYPAL_AMOUNTS, PAYPAL_TEXT, selectorItems, selectorName } from "../givingData";

  let open = $state<"coffee" | "paypal" | null>(null);
  let frequency = $state<GiveFrequency>("once");
  let preset = $state<string | null>("10");
  let typed = $state("");
  let card = $state<HTMLDivElement | null>(null);
  const close = () => (open = null);
  useDialogKeys(() => open !== null, () => card, close);
</script>

{#snippet selector(p: PaypalSelectorProps)}
  <Selector equalWidth label={selectorName(p.labelledBy)} items={selectorItems(p.options)} value={p.value} onChange={p.onChange} />
{/snippet}

<Button label="Buy Me a Coffee" labelKey={null} onClick={() => (open = "coffee")} />
<Button label="PayPal" labelKey={null} onClick={() => (open = "paypal")} />
{#if open === "coffee"}
  <CoffeeDialog bind:ref={card} widgetUrl={COFFEE_WIDGET} text={COFFEE_TEXT} onClose={close} />
{:else if open === "paypal"}
  <PaypalDialog
    bind:ref={card}
    bind:frequency
    bind:preset
    bind:typed
    text={PAYPAL_TEXT}
    amounts={PAYPAL_AMOUNTS}
    currencySymbol="€"
    typedValid={Number(typed) > 0}
    renderSelector={selector}
    buttonsRef={() => {}}
    status="idle"
    onClose={close}
  />
{/if}
