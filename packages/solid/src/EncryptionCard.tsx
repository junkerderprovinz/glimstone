import { createEffect, createSignal, For, on, onCleanup, Show, type JSX } from "solid-js";
import {
  createEncryptionCardFlow,
  encryptionBand,
  encryptionCodesLeft,
  ENCRYPTION_CARD_KEYS,
  showTileRefusal,
  withApp,
  type EncryptionCardLabelKeys,
  type EncryptionCardText,
  type EncryptionKey,
  type ToastSeverity,
} from "@glimstone/core";
import { Button } from "./Button.tsx";
import { Card } from "./Card.tsx";
import { ConfirmButton } from "./ConfirmButton.tsx";
import { FieldRow } from "./FieldRow.tsx";
import { FieldRowGroup } from "./FieldRowGroup.tsx";
import { GuardLock } from "./guardLock.tsx";
import { Pill } from "./Pill.tsx";
import { Window } from "./Window.tsx";

export type { EncryptionCardLabelKeys, EncryptionCardText, EncryptionKey } from "@glimstone/core";

// The settings card "Encryption" ("The encryption card" in the design
// language): a band that says whether what the app keeps is encrypted, and the
// recovery codes with the window that shows new ones once.

export interface EncryptionCardProps {
  /** How the app's key is kept, as the app read it. */
  encryption: EncryptionKey;
  /** Whether a password is set, which tells one nobody has signed in with yet from none at all. */
  passwordSet?: boolean;
  /** Nobody is signed in, since the sign-in is turned off, so new codes wait for it. */
  signedOff?: boolean;
  /** Makes new recovery codes and hands them over, or null when nothing was made and the app has said why. A rejection's message goes to `notify`. */
  onNewCodes: () => Promise<readonly string[] | null>;
  /** Saves the codes as a file in place of the browser's download, for a desktop window that asks where. */
  onDownload?: (name: string, content: string) => void;
  /** Puts what was copied, or why no codes were made, into the app's toasts. */
  notify?: (message: string, severity: ToastSeverity) => void;
  /** The card's words, `componentText(lang).encryptionCard` or the app's own. */
  text: EncryptionCardText;
  /** The app's name, for the sentences that say it and the file of codes. */
  app: string;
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
              <FieldRow label={props.text.codes} hint={props.text.codesHint}>
                <Pill class="glim-num">{encryptionCodesLeft(props.encryption.codes, props.text)}</Pill>
                <Show
                  when={props.encryption.codes > 0}
                  fallback={
                    <Button
                      label={props.text.codesNew}
                      labelKey={keys().create}
                      busy={s().busy}
                      disabled={props.signedOff}
                      title={props.signedOff ? props.text.codesSignIn : undefined}
                      data-signin-tile="encryption-codes"
                      onClick={() => void flow.make()}
                    />
                  }
                >
                  <ConfirmButton
                    label={props.text.codesAgain}
                    labelKey={keys().again}
                    verb="overwrite"
                    text={props.text.confirmButton}
                    busy={s().busy}
                    disabled={props.signedOff}
                    title={props.signedOff ? props.text.codesSignIn : undefined}
                    data-signin-tile="encryption-codes"
                    onConfirm={() => void flow.make()}
                  />
                </Show>
              </FieldRow>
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
              <p class="glim-signin-tile-text">{props.text.codesText}</p>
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
