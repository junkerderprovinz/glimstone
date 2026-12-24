<script lang="ts" module>
  import type { AppPasswordAnswer, AppPasswordCardLabelKeys, AppPasswordCardText, ToastSeverity } from "@glimstone/core";

  export type { AppPasswordAnswer, AppPasswordCardLabelKeys, AppPasswordCardText } from "@glimstone/core";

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
</script>

<script lang="ts">
  import { onDestroy, untrack } from "svelte";
  import { appPasswordReady, APP_PASSWORD_CARD_KEYS, createAppPasswordCardFlow, showTileRefusal, signInShortHint, watchButtonRowFit, withApp } from "@glimstone/core";
  import Button from "./Button.svelte";
  import Card from "./Card.svelte";
  import EmptyState from "./EmptyState.svelte";
  import FieldRow from "./FieldRow.svelte";
  import FieldRowGroup from "./FieldRowGroup.svelte";
  import PasswordField from "./PasswordField.svelte";
  import { IconCancel } from "./glyphs.js";

  // The settings card "Password" of an app without a sign-in ("The app
  // password card" in the design language): sets, changes and removes the
  // password that encrypts what the app keeps.
  let { passwordSet, onPassword, minPassword = 12, notify, text, app, hueIndex, labelKeys }: AppPasswordCardProps = $props();

  const flow = createAppPasswordCardFlow(() => ({ passwordSet, onPassword, notify }));
  let s = $state.raw(flow.state());
  onDestroy(flow.subscribe(() => (s = flow.state())));
  const refusals = $derived(s.refusal?.count);
  $effect(() => {
    void refusals;
    return untrack(() => showTileRefusal(s.refusal));
  });
  const keys = $derived<AppPasswordCardLabelKeys>({ ...APP_PASSWORD_CARD_KEYS, ...labelKeys });
  const setting = $derived(s.form === "set");
  const ready = $derived(appPasswordReady(s, passwordSet));
</script>

<Card data-glim="AppPasswordCard" title={text.title} hint={withApp(text.hint, app)} {hueIndex} data-signin-card="password">
  <form
    class="glim-signin-tile-body"
    onsubmit={(e) => {
      e.preventDefault();
      void flow.submit();
    }}
  >
    {#if s.form === null && !passwordSet}
      <EmptyState nested art="signin-password" title={text.none} />
    {:else}
      <FieldRowGroup>
        {#if s.form === null}
          <FieldRow label={text.title} value={text.set} />
        {:else if passwordSet}
          <FieldRow label={text.current}>
            <PasswordField
              autocomplete="current-password"
              value={s.current}
              text={text.passwordField}
              error={s.wrong ? text.wrong : undefined}
              oninput={(e) => flow.set("current", e.currentTarget.value)}
            />
          </FieldRow>
        {/if}
        {#if setting}
          <FieldRow label={text.next}>
            <PasswordField
              confirm
              value={s.next}
              text={text.passwordField}
              note={signInShortHint(text.short, s.next, minPassword)}
              oninput={(e) => flow.set("next", e.currentTarget.value)}
              onConfirmedChange={flow.setConfirmed}
            />
          </FieldRow>
        {/if}
      </FieldRowGroup>
    {/if}
    {#if s.form === "remove"}<p class="glim-signin-tile-text">{withApp(text.removeText, app)}</p>{/if}
    <div {@attach watchButtonRowFit} class="glim-signin-tile-foot glim-empty-foot">
      {#if s.form === null}
        {#if passwordSet}<Button label={text.remove} labelKey={keys.remove} onClick={() => flow.open("remove")} />{/if}
        <Button label={passwordSet ? text.change : text.add} labelKey={passwordSet ? keys.change : keys.add} onClick={() => flow.open("set")} />
      {:else}
        <Button label={text.cancel} labelKey="common.cancel" glyph={IconCancel} onClick={flow.cancel} />
        <Button
          type="submit"
          label={setting ? text.save : text.remove}
          labelKey={setting ? keys.save : keys.remove}
          tone={setting ? "accent" : "neutral"}
          busy={s.busy}
          disabled={!ready && !s.busy}
          data-signin-tile="app-password"
        />
      {/if}
    </div>
  </form>
</Card>
