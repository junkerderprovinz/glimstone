import { createEffect, createSignal, mergeProps, on, onCleanup, onMount, Show } from "solid-js";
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

export function AppPasswordCard(own: AppPasswordCardProps) {
  const props = mergeProps({ minPassword: 12 }, own);
  const flow = createAppPasswordCardFlow(() => props);
  const [s, setS] = createSignal(flow.state());
  onCleanup(flow.subscribe(() => setS(flow.state())));
  createEffect(on(() => s().refusal?.count, () => onCleanup(showTileRefusal(s().refusal))));
  const keys = (): AppPasswordCardLabelKeys => ({ ...APP_PASSWORD_CARD_KEYS, ...props.labelKeys });
  const form = () => s().form;
  const setting = () => form() === "set";

  return (
    <Card data-glim="AppPasswordCard" title={props.text.title} hint={withApp(props.text.hint, props.app)} hueIndex={props.hueIndex} data-signin-card="password">
      <form
        class="glim-signin-tile-body"
        onSubmit={(e) => {
          e.preventDefault();
          void flow.submit();
        }}
      >
        <Show when={form() !== null || props.passwordSet} fallback={<EmptyState nested art="signin-password" title={props.text.none} />}>
          <FieldRowGroup>
            <Show when={form() === null}>
              <FieldRow label={props.text.title} value={props.text.set} />
            </Show>
            <Show when={form() !== null && props.passwordSet}>
              <FieldRow label={props.text.current}>
                <PasswordField
                  autocomplete="current-password"
                  value={s().current}
                  text={props.text.passwordField}
                  error={s().wrong ? props.text.wrong : undefined}
                  onInput={(e) => flow.set("current", e.currentTarget.value)}
                />
              </FieldRow>
            </Show>
            <Show when={setting()}>
              <FieldRow label={props.text.next}>
                <PasswordField
                  confirm
                  value={s().next}
                  text={props.text.passwordField}
                  note={signInShortHint(props.text.short, s().next, props.minPassword)}
                  onInput={(e) => flow.set("next", e.currentTarget.value)}
                  onConfirmedChange={flow.setConfirmed}
                />
              </FieldRow>
            </Show>
          </FieldRowGroup>
        </Show>
        <Show when={form() === "remove"}>
          <p class="glim-signin-tile-text">{withApp(props.text.removeText, props.app)}</p>
        </Show>
        <div ref={(el) => onMount(() => onCleanup(watchButtonRowFit(el)))} class="glim-signin-tile-foot glim-empty-foot">
          <Show
            when={form() !== null}
            fallback={
              <>
                <Show when={props.passwordSet}>
                  <Button label={props.text.remove} labelKey={keys().remove} onClick={() => flow.open("remove")} />
                </Show>
                <Button label={props.passwordSet ? props.text.change : props.text.add} labelKey={props.passwordSet ? keys().change : keys().add} onClick={() => flow.open("set")} />
              </>
            }
          >
            <Button label={props.text.cancel} labelKey="common.cancel" glyph={<IconCancel />} onClick={flow.cancel} />
            <Button
              type="submit"
              label={setting() ? props.text.save : props.text.remove}
              labelKey={setting() ? keys().save : keys().remove}
              tone={setting() ? "accent" : "neutral"}
              busy={s().busy}
              disabled={!appPasswordReady(s(), props.passwordSet) && !s().busy}
              data-signin-tile="app-password"
            />
          </Show>
        </div>
      </form>
    </Card>
  );
}
