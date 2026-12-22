// The app password card without a framework ("The app password card" in
// design-language.md): the password of an app without a sign-in, such as a
// desktop window, which encrypts what the app keeps. The app stores it, so the
// card names no route.

import { en } from "./componentLocales/en.ts";
import type { ComponentWords } from "./componentWords.ts";
import type { PasswordFieldText } from "./passwordField.ts";
import type { ToastSeverity } from "./toastEngine.ts";

export type AppPasswordCardText = ComponentWords["appPasswordCard"] & { passwordField: PasswordFieldText };

export function appPasswordCardText(w: ComponentWords): AppPasswordCardText {
  return { ...w.appPasswordCard, passwordField: w.passwordField };
}

export const APP_PASSWORD_CARD_TEXT: AppPasswordCardText = appPasswordCardText(en);

/** What the app answers when the current password does not match. Anything else it refuses is a rejection. */
export type AppPasswordAnswer = "wrongPassword" | void;

export interface AppPasswordCardState {
  /** The open form, or null while the card only shows whether there is a password. */
  form: "set" | "remove" | null;
  current: string;
  next: string;
  /** The new password's two fields agree. */
  confirmed: boolean;
  /** The current password was wrong. */
  wrong: boolean;
  busy: boolean;
  /** The button that shakes, by its `data-signin-tile` hook. `count` grows with every refusal. */
  refusal: { hook: string; count: number } | null;
}

export interface AppPasswordCardOptions {
  passwordSet: boolean;
  onPassword: (current: string, next: string) => Promise<AppPasswordAnswer>;
  notify?: (message: string, severity: ToastSeverity) => void;
}

export interface AppPasswordCardFlow {
  state(): AppPasswordCardState;
  subscribe(listener: () => void): () => void;
  open(form: "set" | "remove"): void;
  cancel(): void;
  set(field: "current" | "next", value: string): void;
  setConfirmed(confirmed: boolean): void;
  submit(): Promise<void>;
}

const CLOSED = { form: null, current: "", next: "", confirmed: false, wrong: false } as const;

/** Whether the open form has all it needs to be sent. */
export function appPasswordReady(s: AppPasswordCardState, passwordSet: boolean): boolean {
  if (s.busy || s.form === null || (passwordSet && s.current === "")) return false;
  return s.form === "remove" || s.confirmed;
}

/** The flow behind one card. `options` is read at every step, so a framework hands in its current props. */
export function createAppPasswordCardFlow(options: () => AppPasswordCardOptions): AppPasswordCardFlow {
  let state: AppPasswordCardState = { ...CLOSED, busy: false, refusal: null };
  const listeners = new Set<() => void>();
  const update = (change: Partial<AppPasswordCardState>) => {
    state = { ...state, ...change };
    listeners.forEach((fn) => fn());
  };
  const refuse = () => ({ refusal: { hook: "app-password", count: (state.refusal?.count ?? 0) + 1 } });
  return {
    state: () => state,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    open: (form) => update({ ...CLOSED, form }),
    cancel: () => update(CLOSED),
    set: (field, value) => update(field === "current" ? { current: value, wrong: false } : { next: value }),
    setConfirmed: (confirmed) => update({ confirmed }),
    async submit() {
      if (!appPasswordReady(state, options().passwordSet)) return;
      update({ busy: true, wrong: false });
      try {
        const answer = await options().onPassword(state.current, state.form === "remove" ? "" : state.next);
        update(answer === "wrongPassword" ? { busy: false, wrong: true, ...refuse() } : { ...CLOSED, busy: false });
      } catch (e) {
        options().notify?.(e instanceof Error ? e.message : String(e), "fail");
        update({ busy: false, ...refuse() });
      }
    },
  };
}

/** The label keys behind the card's buttons, which pick their glyphs (glyphFor). */
export interface AppPasswordCardLabelKeys {
  add: string;
  change: string;
  remove: string;
  save: string;
}

export const APP_PASSWORD_CARD_KEYS: AppPasswordCardLabelKeys = { add: "setPassword", change: "edit", remove: "removePassword", save: "setPassword" };
