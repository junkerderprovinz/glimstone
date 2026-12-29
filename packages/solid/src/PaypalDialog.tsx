// The window for PayPal: how often and how much in the house's own controls,
// then PayPal's two buttons. The PayPal button opens PayPal's login popup; the
// card button opens a card form inside this window, for somebody without a
// PayPal account.
//
// PayPal draws its buttons itself and allows no more than a colour, a radius
// and a height, so the window keeps them apart from the house controls above
// them. Like the other give windows it holds no state: the app owns the
// selection, Escape and the portal, and passes its own horizontal selector in.
import { onCleanup, onMount, Show, type JSX } from "solid-js";
import { FREE_AMOUNT, watchFreeAmount, type GiveFrequency } from "@glimstone/core";
import { PAYPAL_LOGO_SVG } from "@glimstone/core/appMarks";
import { Button } from "./Button.tsx";
import { IconClose } from "./glyphs.tsx";
import { BrandMark } from "./ReadmeButton.tsx";
import { WindowLead } from "./WindowLead.tsx";

export interface PaypalSelectorProps {
  labelledBy: string;
  options: { value: string; label: string }[];
  value: string;
  onChange: (value: string) => void;
}

export interface PaypalDialogProps {
  text: {
    title: string;
    frequencyLabel: string;
    frequencies: Record<GiveFrequency, string>;
    amountLabel: string;
    /** The free amount's segment, and the name of the field it opens. */
    otherAmount: string;
    loading: string;
    thanks: string;
    failed: string;
    closeLabel: string;
  };
  frequency: GiveFrequency;
  onFrequency: (frequency: GiveFrequency) => void;
  /** The preset amounts, as whole numbers in the currency. */
  amounts: string[];
  currencySymbol: string;
  /** The picked preset, or null while the free amount is picked. */
  preset: string | null;
  onPreset: (amount: string | null) => void;
  typed: string;
  /** Whether `typed` parses as an amount PayPal accepts. */
  typedValid: boolean;
  onTyped: (text: string) => void;
  /** The app's own horizontal selector. */
  renderSelector: (props: PaypalSelectorProps) => JSX.Element;
  /** From usePaypalButtons. */
  buttonsRef: (el: HTMLDivElement) => void;
  status: "idle" | "done" | "failed";
  onClose: () => void;
  /** The window's own card, for the app's Escape handling and focus trap. */
  ref?: HTMLDivElement | ((el: HTMLDivElement) => void);
}

const FREQUENCIES: GiveFrequency[] = ["once", "month", "year"];

export function PaypalDialog(props: PaypalDialogProps) {
  return (
    <div
      class="glim-modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) props.onClose();
      }}
    >
      <div
        data-glim="PaypalDialog"
        data-glim-title={props.text.title}
        ref={props.ref}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="paypal-window-title"
        class="glim-modal-card glim-window glim-window--picture"
      >
        <WindowLead
          id="paypal-window-title"
          named
          picture={<span class="glim-window-logo glim-window-logo--wordmark glim-tile-paypal-own"><BrandMark svg={PAYPAL_LOGO_SVG} /></span>}
          title={props.text.title}
        />

        <div class="glim-give-body glim-give-body--scroll">
          <div class="glim-give-group">
            <span id="paypal-frequency" class="glim-eyebrow">
              {props.text.frequencyLabel}
            </span>
            {props.renderSelector({
              labelledBy: "paypal-frequency",
              get options() {
                return FREQUENCIES.map((f) => ({ value: f, label: props.text.frequencies[f] }));
              },
              get value() {
                return props.frequency;
              },
              onChange: (v) => props.onFrequency(v as GiveFrequency),
            })}
          </div>

          <div class="glim-give-group">
            <span id="paypal-amount" class="glim-eyebrow">
              {props.text.amountLabel}
            </span>
            <div class="glim-give-amounts">
              <div>
                {props.renderSelector({
                  labelledBy: "paypal-amount",
                  get options() {
                    return [
                      ...props.amounts.map((a) => ({ value: a, label: `${a} ${props.currencySymbol}` })),
                      { value: FREE_AMOUNT, label: props.text.otherAmount },
                    ];
                  },
                  get value() {
                    return props.preset ?? FREE_AMOUNT;
                  },
                  onChange: (v) => props.onPreset(v === FREE_AMOUNT ? null : v),
                })}
              </div>
              <Show when={props.preset === null}>
                <label ref={(el) => onMount(() => onCleanup(watchFreeAmount(el)))} class="glim-give-free">
                  <span class="glim-give-free-value" data-typed={props.typed || "0"}>
                    <input
                      type="text"
                      inputmode="decimal"
                      value={props.typed}
                      placeholder="0"
                      aria-label={props.text.otherAmount}
                      aria-invalid={props.typed !== "" && !props.typedValid}
                      onInput={(e) => props.onTyped(e.currentTarget.value)}
                    />
                  </span>
                  <span aria-hidden="true">{props.currencySymbol}</span>
                </label>
              </Show>
            </div>
          </div>

          <div ref={props.buttonsRef} class="glim-give-wallet">
            <p class="glim-give-loading">{props.text.loading}</p>
          </div>

          <Show when={props.status === "done"}>
            <p class="glim-give-status glim-give-status--ok">{props.text.thanks}</p>
          </Show>
          <Show when={props.status === "failed"}>
            <p class="glim-give-status glim-give-status--fail">{props.text.failed}</p>
          </Show>
        </div>

        <div class="glim-modal-foot">
          <Button label={props.text.closeLabel} labelKey="common.close" glyph={<IconClose />} tone="neutral" onClick={() => props.onClose()} />
        </div>
      </div>
    </div>
  );
}
