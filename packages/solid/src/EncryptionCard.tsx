import { createEffect, createSignal, For, on, onCleanup, onMount, Show, type JSX } from "solid-js";
import {
  createEncryptionCardFlow,
  encryptionBand,
  encryptionCodesLeft,
  encryptionCodesWords,
  encryptionPasswordError,
  ENCRYPTION_CARD_KEYS,
  showTileRefusal,
  watchButtonRowFit,
  withApp,
  type EncryptionCardLabelKeys,
  type EncryptionCardText,
  type EncryptionCodesAnswer,
  type EncryptionKey,
  type ToastSeverity,
} from "@glimstone/core";
import { Button } from "./Button.tsx";
import { Card } from "./Card.tsx";
import { ConfirmButton } from "./ConfirmButton.tsx";
import { FieldRow } from "./FieldRow.tsx";
import { FieldRowGroup } from "./FieldRowGroup.tsx";
import { IconCancel } from "./glyphs.tsx";
import { GuardLock } from "./guardLock.tsx";
import { PasswordField } from "./PasswordField.tsx";
import { Pill } from "./Pill.tsx";
import { Window } from "./Window.tsx";

export type { EncryptionCardLabelKeys, EncryptionCardText, EncryptionCodesAnswer, EncryptionKey } from "@glimstone/core";

// The settings card "Encryption" ("The encryption card" in the design
// language): a band that says whether what the app keeps is encrypted, and the
// recovery codes with the window that shows new ones once.

export interface EncryptionCardProps {
  /** How the app's key is kept, as the app read it. */
  encryption: EncryptionKey;
  /** Whether a password is set, which tells one nobody has signed in with yet from none at all. */
  passwordSet?: boolean;
  /** Nobody is signed in, since the sign-in is turned off, so the card asks for the current password before new codes. */
  signedOff?: boolean;
  /**
   * Makes new recovery codes and hands them over, or null when nothing was made and the app has said why.
   * While the sign-in is off it gets the password and may answer "wrongPassword" or "throttled". A rejection's message goes to `notify`.
   */
  onNewCodes: (password?: string) => Promise<EncryptionCodesAnswer>;
  /** Saves the codes as a file in place of the browser's download, for a desktop window that asks where. */
  onDownload?: (name: string, content: string) => void;
  /** Puts what was copied, or why no codes were made, into the app's toasts. */
  notify?: (message: string, severity: ToastSeverity) => void;
  /** The card's words, `componentText(lang).encryptionCard` or the app's own. */
  text: EncryptionCardText;
  /** The app's name, for the sentences that say it and the file of codes. */
  app: string;
  /** A code also stands in for the password or the phone at sign-in, so the row and the window say so. `SignInTile` takes the same option. */
  oneSetOfCodes?: boolean;
  /** The card's rainbow position. */
  hueIndex?: number;
  labelKeys?: Partial<EncryptionCardLabelKeys>;
  /** A picture of the app's own that explains the card, above everything else. */
  picture?: JSX.Element;
  /** Rows of the app's own on the same subject, such as the encryption of its backups. */
  children?: JSX.Element;
}

export function EncryptionCard(props: EncryptionCardProps) {
  const flow = createEncryptionCardFlow(() => props);
  const [s, setS] = createSignal(flow.state());
  onCleanup(flow.subscribe(() => setS(flow.state())));
  createEffect(on(() => s().refusal?.count, () => onCleanup(showTileRefusal(s().refusal))));
  const keys = (): EncryptionCardLabelKeys => ({ ...ENCRYPTION_CARD_KEYS, ...props.labelKeys });
  const words = () => encryptionCodesWords(props.text, props.oneSetOfCodes ?? false);
  const band = () => encryptionBand(props.encryption, props.passwordSet ?? false, props.text, props.app);

  return (
    <Card data-glim="EncryptionCard" title={props.text.title} hint={withApp(props.text.hint, props.app)} hueIndex={props.hueIndex} data-signin-card="encryption">
      <div class="glim-signin-tile-body">
        {props.picture}
        <div class={band().tone === "warn" ? "glim-backup-guard glim-backup-guard--warn" : "glim-backup-guard"}>
          <GuardLock shackle={band().shackle} />
          <div class="glim-backup-guard-text">
            <p class="glim-backup-guard-title">{band().title}</p>
            <p class="glim-backup-guard-line">{band().line}</p>
          </div>
        </div>
        <Show when={props.encryption.sealed || "children" in props}>
          <FieldRowGroup>
            <Show when={props.encryption.sealed}>
              <FieldRow label={props.text.codes} hint={words().hint}>
                <Pill class="glim-num">{encryptionCodesLeft(props.encryption.codes, props.text)}</Pill>
                <Show when={!s().asking}>
                  <Show
                    when={props.encryption.codes > 0}
                    fallback={<Button label={props.text.codesNew} labelKey={keys().create} busy={s().busy} data-signin-tile="encryption-codes" onClick={() => void flow.make()} />}
                  >
                    <ConfirmButton
                      label={props.text.codesAgain}
                      labelKey={keys().again}
                      verb="overwrite"
                      text={props.text.confirmButton}
                      busy={s().busy}
                      data-signin-tile="encryption-codes"
                      onConfirm={() => void flow.make()}
                    />
                  </Show>
                </Show>
              </FieldRow>
            </Show>
            <Show when={s().asking}>
              <FieldRow label={props.text.current}>
                <PasswordField
                  autocomplete="current-password"
                  value={s().password}
                  text={props.text.passwordField}
                  error={encryptionPasswordError(s(), props.text)}
                  onInput={(e) => flow.setPassword(e.currentTarget.value)}
                  onKeyDown={(e) => {
                    if (e.key !== "Enter") return;
                    e.preventDefault();
                    void flow.make();
                  }}
                />
              </FieldRow>
              <div ref={(el) => onMount(() => onCleanup(watchButtonRowFit(el)))} class="glim-signin-tile-foot">
                <Button label={props.text.cancel} labelKey="common.cancel" glyph={<IconCancel />} onClick={flow.cancel} />
                <Button
                  label={props.text.codesNew}
                  labelKey={keys().create}
                  tone="accent"
                  busy={s().busy}
                  disabled={s().password === "" && !s().busy}
                  data-signin-tile="encryption-codes"
                  onClick={() => void flow.make()}
                />
              </div>
            </Show>
            {props.children}
          </FieldRowGroup>
        </Show>
      </div>
      <Show when={s().codes}>
        {(codes) => (
          <Window
            title={props.text.codes}
            text={{ cancel: props.text.saved, close: props.text.saved }}
            closeOnBackdrop={false}
            onClose={flow.close}
            actions={[
              { label: props.text.copy, labelKey: keys().copy, onClick: () => (void flow.copy(), false) },
              { label: props.text.download, labelKey: keys().download, onClick: () => (flow.download(), false) },
              { label: props.text.saved, labelKey: keys().saved, primary: true, wayOut: true },
            ]}
          >
            <div class="glim-signin-tile-body">
              <p class="glim-signin-tile-text">{words().text}</p>
              <ul class="glim-signin-tile-codes glim-signin-tile-codes--long">
                <For each={codes()}>{(code) => <li>{code}</li>}</For>
              </ul>
            </div>
          </Window>
        )}
      </Show>
    </Card>
  );
}
