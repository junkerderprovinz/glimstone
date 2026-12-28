// The coffee and PayPal windows' words and amounts, shared by the four frameworks.

// An empty page in place of Buy Me a Coffee's own, so the site loads nothing from it.
export const COFFEE_WIDGET = "about:blank";
export const COFFEE_TEXT = {
  title: "Buy Me a Coffee",
  closeLabel: "Close",
};

export const PAYPAL_AMOUNTS = ["5", "10", "25", "50"];
export const PAYPAL_TEXT = {
  title: "PayPal",
  frequencyLabel: "How often",
  frequencies: { once: "Once", month: "Monthly", year: "Yearly" },
  amountLabel: "Amount",
  otherAmount: "Other amount",
  loading: "PayPal's buttons load here.",
  thanks: "Thank you!",
  failed: "PayPal did not answer.",
  closeLabel: "Close",
};

export const selectorItems = (options: { value: string; label: string }[]) => options.map((o) => ({ id: o.value, label: o.label }));
export const selectorName = (labelledBy: string) => (labelledBy === "paypal-amount" ? PAYPAL_TEXT.amountLabel : PAYPAL_TEXT.frequencyLabel);
