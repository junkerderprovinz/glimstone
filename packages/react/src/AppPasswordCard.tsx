import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  appPasswordReady,
  APP_PASSWORD_CARD_KEYS,
  createAppPasswordCardFlow,
  showTileRefusal,
  signInShortHint,
  watchButtonRowFit,
  withApp,
  type AppPasswordAnswer,
  type AppPasswordCardLabelKeys,
  type AppPasswordCardText,
  type ToastSeverity,
} from "@glimstone/core";
import { Button } from "./Button.tsx";
import { Card } from "./Card.tsx";
import { EmptyState } from "./EmptyState.tsx";
import { FieldRow } from "./FieldRow.tsx";
import { FieldRowGroup } from "./FieldRowGroup.tsx";
import { IconCancel } from "./glyphs.tsx";
import { PasswordField } from "./PasswordField.tsx";

export type { AppPasswordAnswer, AppPasswordCardLabelKeys, AppPasswordCardText } from "@glimstone/core";

// The settings card "Password" of an app without a sign-in ("The app password
// card" in the design language): sets, changes and removes the password that
// encrypts what the app keeps.

export interface AppPasswordCardProps {
  /** Whether a password is set. The password itself never comes back. */
  passwordSet: boolean;
  /** Stores the new password, or removes it when handed an empty one. `current` is empty while there is none. Answers "wrongPassword" for a wrong current one, and a rejection's message goes to `notify`. */
  onPassword: (current: string, next: string) => Promise<AppPasswordAnswer>;
  /** The length under which the card suggests a longer password. A short one is still taken. */
  minPassword?: number;
  /** Puts why a change failed into the app's toasts. */
  notify?: (message: string, severity: ToastSeverity) => void;
  /** The card's words, `componentText(lang).appPasswordCard` or the app's own. */
  text: AppPasswordCardText;
  /** The app's name, for the sentences that say it. */
  app: string;
  /** The card's rainbow position. */
  hueIndex?: number;
  labelKeys?: Partial<AppPasswordCardLabelKeys>;
}

export function AppPasswordCard(props: AppPasswordCardProps) {
  const { passwordSet, minPassword = 12, text, app, hueIndex, labelKeys } = props;
  const latest = useRef(props);
  latest.current = props;
  const [flow] = useState(() => createAppPasswordCardFlow(() => latest.current));
  const s = useSyncExternalStore(flow.subscribe, flow.state, flow.state);
  useEffect(() => showTileRefusal(s.refusal), [s.refusal?.count]);
  const keys: AppPasswordCardLabelKeys = { ...APP_PASSWORD_CARD_KEYS, ...labelKeys };
  const ready = appPasswordReady(s, passwordSet);

  return (
    <Card data-glim="AppPasswordCard" title={text.title} hint={withApp(text.hint, app)} hueIndex={hueIndex} data-signin-card="password">
      <form
        className="glim-signin-tile-body"
        onSubmit={(e) => {
          e.preventDefault();
          void flow.submit();
        }}
      >
        {s.form === null && !passwordSet ? (
          <EmptyState nested art="signin-password" title={text.none} />
        ) : (
          <FieldRowGroup>
            {s.form === null && <FieldRow label={text.title} value={text.set} />}
            {s.form !== null && passwordSet && (
              <FieldRow label={text.current}>
                <PasswordField
                  autoComplete="current-password"
                  value={s.current}
                  text={text.passwordField}
                  error={s.wrong ? text.wrong : undefined}
                  onChange={(e) => flow.set("current", e.target.value)}
                />
              </FieldRow>
            )}
            {s.form === "set" && (
              <FieldRow label={text.next}>
                <PasswordField
                  confirm
                  value={s.next}
                  text={text.passwordField}
                  note={signInShortHint(text.short, s.next, minPassword)}
                  onChange={(e) => flow.set("next", e.target.value)}
                  onConfirmedChange={flow.setConfirmed}
                />
              </FieldRow>
            )}
          </FieldRowGroup>
        )}
        {s.form === "remove" && <p className="glim-signin-tile-text">{withApp(text.removeText, app)}</p>}
        <div ref={watchButtonRowFit} className="glim-signin-tile-foot glim-empty-foot">
          {s.form === null ? (
            <>
              {passwordSet && <Button label={text.remove} labelKey={keys.remove} onClick={() => flow.open("remove")} />}
              <Button label={passwordSet ? text.change : text.add} labelKey={passwordSet ? keys.change : keys.add} onClick={() => flow.open("set")} />
            </>
          ) : (
            <>
              <Button label={text.cancel} labelKey="common.cancel" glyph={<IconCancel />} onClick={flow.cancel} />
              <Button
                type="submit"
                label={s.form === "set" ? text.save : text.remove}
                labelKey={s.form === "set" ? keys.save : keys.remove}
                tone={s.form === "set" ? "accent" : "neutral"}
                busy={s.busy}
                disabled={!ready && !s.busy}
                data-signin-tile="app-password"
              />
            </>
          )}
        </div>
      </form>
    </Card>
  );
}
