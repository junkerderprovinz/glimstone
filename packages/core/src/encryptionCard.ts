// The encryption card without a framework ("The encryption card" in
// design-language.md): a band that says whether what the app keeps is
// encrypted, and the recovery codes that open it beside the password. The app
// reads the state and makes the codes, so the card names no route.

import { lockShackle } from "./autoBackupCard.ts";
import { copyText } from "./clipboard.ts";
import { en } from "./componentLocales/en.ts";
import type { ComponentWords } from "./componentWords.ts";
import type { ConfirmButtonText } from "./confirmButton.ts";
import { fill } from "./fortressText.ts";
import { saveBackupFile } from "./backupCard.ts";
import type { ToastSeverity } from "./toastEngine.ts";
import { withApp } from "./versionCards.ts";

export type EncryptionCardText = ComponentWords["encryptionCard"] & { confirmButton: ConfirmButtonText };

export function encryptionCardText(w: ComponentWords): EncryptionCardText {
  return { ...w.encryptionCard, confirmButton: w.confirmButton };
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

/** The file the codes are saved to, such as "bombvault-codes.txt". */
export function encryptionCodesFile(app: string): string {
  const name = app.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "");
  return `${name || "recovery"}-codes.txt`;
}

export interface EncryptionCardState {
  /** The new codes while their window is open. They are not shown again. */
  codes: readonly string[] | null;
  busy: boolean;
  /** The button that shakes, by its `data-signin-tile` hook. `count` grows with every refusal. */
  refusal: { hook: string; count: number } | null;
}

export interface EncryptionCardOptions {
  text: EncryptionCardText;
  app: string;
  onNewCodes: () => Promise<readonly string[] | null>;
  onDownload?: (name: string, content: string) => void;
  notify?: (message: string, severity: ToastSeverity) => void;
}

export interface EncryptionCardFlow {
  state(): EncryptionCardState;
  subscribe(listener: () => void): () => void;
  make(): Promise<void>;
  copy(): Promise<void>;
  download(): void;
  close(): void;
}

/** The flow behind one card. `options` is read at every step, so a framework hands in its current props. */
export function createEncryptionCardFlow(options: () => EncryptionCardOptions): EncryptionCardFlow {
  let state: EncryptionCardState = { codes: null, busy: false, refusal: null };
  const listeners = new Set<() => void>();
  const update = (change: Partial<EncryptionCardState>) => {
    state = { ...state, ...change };
    listeners.forEach((fn) => fn());
  };
  return {
    state: () => state,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    async make() {
      if (state.busy) return;
      update({ busy: true });
      try {
        const codes = await options().onNewCodes();
        update({ busy: false, codes });
      } catch (e) {
        options().notify?.(e instanceof Error ? e.message : String(e), "fail");
        update({ busy: false, refusal: { hook: "encryption-codes", count: (state.refusal?.count ?? 0) + 1 } });
      }
    },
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

/** The label keys behind the card's buttons, which pick their glyphs (glyphFor). */
export interface EncryptionCardLabelKeys {
  create: string;
  again: string;
  copy: string;
  download: string;
  saved: string;
}

export const ENCRYPTION_CARD_KEYS: EncryptionCardLabelKeys = { create: "add", again: "retry", copy: "copy", download: "download", saved: "confirm" };
