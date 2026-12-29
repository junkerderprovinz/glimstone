// The encryption card without a framework ("The encryption card" in
// design-language.md): a band that says whether what the app keeps is
// encrypted, and the recovery codes that open it beside the password. The app
// reads the state and makes the codes, so the card names no route.

import { lockShackle } from "./autoBackupCard.ts";
import { copyText } from "./clipboard.ts";
import { en } from "./componentLocales/en.ts";
import type { ComponentWords } from "./componentWords.ts";
import type { ConfirmButtonText } from "./confirmButton.ts";
import type { PasswordFieldText } from "./passwordField.ts";
import { fill } from "./fortressText.ts";
import { saveBackupFile } from "./backupCard.ts";
import type { ToastSeverity } from "./toastEngine.ts";
import { withApp } from "./versionCards.ts";

export type EncryptionCardText = ComponentWords["encryptionCard"] & { confirmButton: ConfirmButtonText; passwordField: PasswordFieldText };

export function encryptionCardText(w: ComponentWords): EncryptionCardText {
  return { ...w.encryptionCard, confirmButton: w.confirmButton, passwordField: w.passwordField };
}

export const ENCRYPTION_CARD_TEXT: EncryptionCardText = encryptionCardText(en);

/** How the app's key is kept. */
export interface EncryptionKey {
  /** A password encrypts everything the app keeps. */
  sealed: boolean;
  /** The key lies in the settings folder in clear. */
  readable: boolean;
  /** How many recovery codes are left. */
  codes: number;
}

/**
 * The band's heading, line, tint and padlock. `passwordSet` tells a password
 * that has not encrypted anything yet, since nobody signed in with it, from
 * none at all.
 */
export function encryptionBand(key: EncryptionKey, passwordSet: boolean, text: EncryptionCardText, app: string): { title: string; line: string; tone: "accent" | "warn"; shackle: string } {
  if (key.sealed && !key.readable) return { title: text.on, line: text.onLine, tone: "accent", shackle: lockShackle(true) };
  const open = { tone: "warn", shackle: lockShackle(false) } as const;
  if (key.sealed) return { title: text.readable, line: withApp(text.readableLine, app), ...open };
  return { title: text.off, line: withApp(passwordSet ? text.signInLine : text.offLine, app), ...open };
}

/** The value of the recovery codes' row. */
export function encryptionCodesLeft(count: number, text: EncryptionCardText): string {
  return count > 0 ? fill(text.codesLeft, { count }) : text.codesNone;
}

/**
 * What the row's (i) and the window say about the codes. With one set of codes
 * a code also gets somebody in without the password or the phone.
 */
export function encryptionCodesWords(text: EncryptionCardText, oneSetOfCodes: boolean): { hint: string; text: string } {
  return oneSetOfCodes ? { hint: text.codesHintAll, text: text.codesTextAll } : { hint: text.codesHint, text: text.codesText };
}

/** The file the codes are saved to, such as "bombvault-codes.txt". */
export function encryptionCodesFile(app: string): string {
  const name = app.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "");
  return `${name || "recovery"}-codes.txt`;
}

/**
 * What the app hands back for new codes: the codes, null when nothing was made
 * and the app has said why, or why the password it was given did not do.
 */
export type EncryptionCodesAnswer = readonly string[] | null | EncryptionPasswordRefusal;

/** The password was wrong, or there were too many tries and the app wants a short wait. */
export type EncryptionPasswordRefusal = "wrongPassword" | "throttled";

export interface EncryptionCardState {
  /** The new codes while their window is open. They are not shown again. */
  codes: readonly string[] | null;
  /** With the sign-in off the card asks for the current password before it makes codes. */
  asking: boolean;
  password: string;
  /** Why the last password did not do, until it is typed again. */
  refused: EncryptionPasswordRefusal | null;
  busy: boolean;
  /** The button that shakes, by its `data-signin-tile` hook. `count` grows with every refusal. */
  refusal: { hook: string; count: number } | null;
}

export interface EncryptionCardOptions {
  text: EncryptionCardText;
  app: string;
  /** Nobody is signed in, so the codes wait for the current password. */
  signedOff?: boolean;
  /** Gets the password while the sign-in is off, and nothing otherwise. */
  onNewCodes: (password?: string) => Promise<EncryptionCodesAnswer>;
  onDownload?: (name: string, content: string) => void;
  notify?: (message: string, severity: ToastSeverity) => void;
}

export interface EncryptionCardFlow {
  state(): EncryptionCardState;
  subscribe(listener: () => void): () => void;
  /** Makes the codes, or with the sign-in off opens the password first and sends it on the next call. */
  make(): Promise<void>;
  setPassword(value: string): void;
  cancel(): void;
  copy(): Promise<void>;
  download(): void;
  close(): void;
}

/** The flow behind one card. `options` is read at every step, so a framework hands in its current props. */
export function createEncryptionCardFlow(options: () => EncryptionCardOptions): EncryptionCardFlow {
  let state: EncryptionCardState = { codes: null, asking: false, password: "", refused: null, busy: false, refusal: null };
  const listeners = new Set<() => void>();
  const update = (change: Partial<EncryptionCardState>) => {
    state = { ...state, ...change };
    listeners.forEach((fn) => fn());
  };
  const shake = () => ({ hook: "encryption-codes", count: (state.refusal?.count ?? 0) + 1 });
  return {
    state: () => state,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    async make() {
      if (state.busy) return;
      const signedOff = options().signedOff ?? false;
      if (signedOff && !state.asking) return update({ asking: true, password: "", refused: null });
      if (signedOff && state.password === "") return;
      update({ busy: true, refused: null });
      try {
        const answer = signedOff ? await options().onNewCodes(state.password) : await options().onNewCodes();
        if (answer === "wrongPassword" || answer === "throttled") return update({ busy: false, refused: answer, refusal: shake() });
        update({ busy: false, codes: answer, asking: false, password: "" });
      } catch (e) {
        options().notify?.(e instanceof Error ? e.message : String(e), "fail");
        update({ busy: false, refusal: shake() });
      }
    },
    setPassword: (password) => update({ password, refused: null }),
    cancel: () => update({ asking: false, password: "", refused: null }),
    async copy() {
      if (state.codes && (await copyText(state.codes.join("\n")))) options().notify?.(options().text.copied, "success");
    },
    download() {
      if (!state.codes) return;
      const { app, onDownload } = options();
      const name = encryptionCodesFile(app);
      const content = `${state.codes.join("\n")}\n`;
      if (onDownload) onDownload(name, content);
      else saveBackupFile(name, new Blob([content], { type: "text/plain" }));
    },
    close: () => update({ codes: null }),
  };
}

/** The sentence under the password field, while the last password did not do. */
export function encryptionPasswordError(s: EncryptionCardState, text: EncryptionCardText): string | undefined {
  if (s.refused === "wrongPassword") return text.wrong;
  if (s.refused === "throttled") return text.throttled;
  return undefined;
}

/** The label keys behind the card's buttons, which pick their glyphs (glyphFor). */
export interface EncryptionCardLabelKeys {
  create: string;
  again: string;
  copy: string;
  download: string;
  saved: string;
}

export const ENCRYPTION_CARD_KEYS: EncryptionCardLabelKeys = { create: "add", again: "retry", copy: "copy", download: "download", saved: "confirm" };
