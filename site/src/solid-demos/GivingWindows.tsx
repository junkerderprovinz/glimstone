import { createSignal, Show } from "solid-js";
import type { GiveFrequency } from "@glimstone/core";
import { Button, CoffeeDialog, PaypalDialog, Selector, useDialogKeys } from "@glimstone/solid";
import { Portal } from "solid-js/web";
import { COFFEE_TEXT, COFFEE_WIDGET, PAYPAL_AMOUNTS, PAYPAL_TEXT, selectorItems, selectorName } from "../givingData";

export default function GivingWindows() {
  const [open, setOpen] = createSignal<"coffee" | "paypal" | null>(null);
  const [frequency, setFrequency] = createSignal<GiveFrequency>("once");
  const [preset, setPreset] = createSignal<string | null>("10");
  const [typed, setTyped] = createSignal("");
  let card: HTMLDivElement | undefined;
  const close = () => setOpen(null);
  useDialogKeys(() => open() !== null, () => card ?? null, close);
  return (
    <>
      <Button label="Buy Me a Coffee" labelKey={null} onClick={() => setOpen("coffee")} />
      <Button label="PayPal" labelKey={null} onClick={() => setOpen("paypal")} />
      <Show when={open() === "coffee"}>
        <Portal>
          <CoffeeDialog ref={(el) => (card = el)} widgetUrl={COFFEE_WIDGET} text={COFFEE_TEXT} onClose={close} />
        </Portal>
      </Show>
      <Show when={open() === "paypal"}>
        <Portal>
          <PaypalDialog
            ref={(el) => (card = el)}
            text={PAYPAL_TEXT}
            frequency={frequency()}
            onFrequency={setFrequency}
            amounts={PAYPAL_AMOUNTS}
            currencySymbol="€"
            preset={preset()}
            onPreset={setPreset}
            typed={typed()}
            typedValid={Number(typed()) > 0}
            onTyped={setTyped}
            renderSelector={(p) => <Selector equalWidth label={selectorName(p.labelledBy)} items={selectorItems(p.options)} value={p.value} onChange={p.onChange} />}
            buttonsRef={() => {}}
            status="idle"
            onClose={close}
          />
        </Portal>
      </Show>
    </>
  );
}
