import { useRef, useState } from "react";
import type { GiveFrequency } from "@glimstone/core";
import { Button, CoffeeDialog, PaypalDialog, Selector, useDialogKeys } from "@glimstone/react";
import { createPortal } from "react-dom";
import { COFFEE_TEXT, COFFEE_WIDGET, PAYPAL_AMOUNTS, PAYPAL_TEXT, selectorItems, selectorName } from "../givingData";

export default function GivingWindows() {
  const [open, setOpen] = useState<"coffee" | "paypal" | null>(null);
  const [frequency, setFrequency] = useState<GiveFrequency>("once");
  const [preset, setPreset] = useState<string | null>("10");
  const [typed, setTyped] = useState("");
  const buttons = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const close = () => setOpen(null);
  useDialogKeys(open !== null, card, close);
  return (
    <>
      <Button label="Buy Me a Coffee" labelKey={null} onClick={() => setOpen("coffee")} />
      <Button label="PayPal" labelKey={null} onClick={() => setOpen("paypal")} />
      {open === "coffee" && createPortal(<CoffeeDialog ref={card} widgetUrl={COFFEE_WIDGET} text={COFFEE_TEXT} onClose={close} />, document.body)}
      {open === "paypal" &&
        createPortal(
          <PaypalDialog
            ref={card}
            text={PAYPAL_TEXT}
            frequency={frequency}
            onFrequency={setFrequency}
            amounts={PAYPAL_AMOUNTS}
            currencySymbol="€"
            preset={preset}
            onPreset={setPreset}
            typed={typed}
            typedValid={Number(typed) > 0}
            onTyped={setTyped}
            renderSelector={(p) => <Selector equalWidth label={selectorName(p.labelledBy)} items={selectorItems(p.options)} value={p.value} onChange={p.onChange} />}
            buttonsRef={buttons}
            status="idle"
            onClose={close}
          />,
          document.body,
        )}
    </>
  );
}
