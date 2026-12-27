// The coffee and PayPal windows' words and amounts, shared by the four frameworks.

const appeal = "Toss a coin to your knight. It really helps and keeps the fire in the forge burning. Everything I build costs nothing and shows no ads.";

// An empty page in place of Buy Me a Coffee's own, so the site loads nothing from it.
export const COFFEE_WIDGET = "about:blank";
export const COFFEE_TEXT = {
  title: "Buy Me a Coffee",
  appeal,
  intro: "The payment runs through Buy Me a Coffee, and you need no account there.",
  closeLabel: "Close",
};

export const PAYPAL_AMOUNTS = ["5", "10", "25", "50"];
export const PAYPAL_TEXT = {
  title: "PayPal",
  appeal,
  intro: "The payment runs through PayPal, with an account there or with a card.",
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
