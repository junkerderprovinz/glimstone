import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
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
  picture?: ReactNode;
  /** Rows of the app's own on the same subject, such as the encryption of its backups. */
  children?: ReactNode;
}

export function EncryptionCard(props: EncryptionCardProps) {
  const { encryption, passwordSet = false, signedOff = false, text, app, hueIndex, labelKeys, picture, children } = props;
  const latest = useRef(props);
  latest.current = props;
  const [flow] = useState(() => createEncryptionCardFlow(() => latest.current));
  const s = useSyncExternalStore(flow.subscribe, flow.state, flow.state);
  useEffect(() => showTileRefusal(s.refusal), [s.refusal?.count]);
  const keys: EncryptionCardLabelKeys = { ...ENCRYPTION_CARD_KEYS, ...labelKeys };
  const band = encryptionBand(encryption, passwordSet, text, app);

  return (
    <Card data-glim="EncryptionCard" title={text.title} hint={withApp(text.hint, app)} hueIndex={hueIndex} data-signin-card="encryption">
      <div className="glim-signin-tile-body">
        {picture}
        <div className={band.tone === "warn" ? "glim-backup-guard glim-backup-guard--warn" : "glim-backup-guard"}>
          <GuardLock shackle={band.shackle} />
          <div className="glim-backup-guard-text">
            <p className="glim-backup-guard-title">{band.title}</p>
            <p className="glim-backup-guard-line">{band.line}</p>
          </div>
        </div>
        {(encryption.sealed || children) && (
          <FieldRowGroup>
            {encryption.sealed && (
              <FieldRow label={text.codes} hint={text.codesHint}>
                <Pill className="glim-num">{encryptionCodesLeft(encryption.codes, text)}</Pill>
                {encryption.codes > 0 ? (
                  <ConfirmButton
                    label={text.codesAgain}
                    labelKey={keys.again}
                    verb="overwrite"
                    text={text.confirmButton}
                    busy={s.busy}
                    disabled={signedOff}
                    title={signedOff ? text.codesSignIn : undefined}
                    data-signin-tile="encryption-codes"
                    onConfirm={() => void flow.make()}
                  />
                ) : (
                  <Button
                    label={text.codesNew}
                    labelKey={keys.create}
                    busy={s.busy}
                    disabled={signedOff}
                    title={signedOff ? text.codesSignIn : undefined}
                    data-signin-tile="encryption-codes"
                    onClick={() => void flow.make()}
                  />
                )}
              </FieldRow>
            )}
            {children}
          </FieldRowGroup>
        )}
      </div>
      {s.codes && (
        <Window
          title={text.codes}
          text={{ cancel: text.saved, close: text.saved }}
          closeOnBackdrop={false}
          onClose={flow.close}
          actions={[
            { label: text.copy, labelKey: keys.copy, onClick: () => (void flow.copy(), false) },
            { label: text.download, labelKey: keys.download, onClick: () => (flow.download(), false) },
            { label: text.saved, labelKey: keys.saved, primary: true, wayOut: true },
          ]}
        >
          <div className="glim-signin-tile-body">
            <p className="glim-signin-tile-text">{text.codesText}</p>
            <ul className="glim-signin-tile-codes glim-signin-tile-codes--long">
              {s.codes.map((code) => (
                <li key={code}>{code}</li>
              ))}
            </ul>
          </div>
        </Window>
      )}
    </Card>
  );
}
