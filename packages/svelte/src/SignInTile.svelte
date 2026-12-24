<script lang="ts" module>
  import type { Snippet } from "svelte";
  import type { Catalog, SignInApi, SignInTileCard, SignInTileLabelKeys, SignInTileText, ToastSeverity } from "@glimstone/core";

  export type { SignInTileCard, SignInTileLabelKeys, SignInTileText } from "@glimstone/core";

  export interface SignInTileProps {
    api: SignInApi;
    text: SignInTileText;
    /** The interface language, for counts, lists and dates. */
    lang: string;
    /** The app's name, for the switch that turns the sign-in off, which stays out without it. */
    app?: string;
    /** The identity catalog, `IDENTITY_PROVIDERS`, or the part of it the app offers. */
    providers: Catalog;
    /** What to draw: rows of the sign-in card and cards for the lists, in the tile's own order. What the account may not see stays out. */
    cards?: readonly SignInTileCard[];
    /** The scopes a new token can take, the narrowest first, as the app's kit knows them. */
    scopes?: string[];
    /** Puts what a change did, or why it failed, into the app's toasts. */
    notify?: (message: string, severity: ToastSeverity) => void;
    /** The path a test sign-in comes back to, where the tile stands. */
    returnTo?: string;
    /** The code a sign-in service sent back, from `takeSignInCode()`. */
    arrived?: string | null;
    /** Leaves the page for a test sign-in. Without it the browser goes there. */
    onLeave?: (url: string) => void;
    /** Formats a date the way the app writes them. */
    time?: (iso: string) => string;
    /** Rows of the app's own at the end of the sign-in card, such as the address people reach it at. */
    children?: Snippet;
    /** A card of the app's own right under the sign-in card, such as its encryption. The cards after it move one hue on. */
    belowSignIn?: Snippet;
    /** The rainbow position the first card takes. */
    hueStart?: number;
    labelKeys?: Partial<SignInTileLabelKeys>;
  }
</script>

<script lang="ts">
  import { onDestroy, onMount, untrack } from "svelte";
  import {
    accountFacts,
    componentText,
    createSignInTileFlow,
    fill,
    passkeyFacts,
    plural,
    removalQuestion,
    sessionFacts,
    showTileRefusal,
    SIGN_IN_TILE_CARDS,
    SIGN_IN_TILE_KEYS,
    SIGN_IN_TILE_ROWS,
    signInDevice,
    signInServiceActions,
    signInServiceBadge,
    signInServiceLabel,
    signInServiceStatus,
    signInTileCards,
    signInWhen,
    signInCardArt,
    signInCardNotice,
    signInCardWaiting,
    signInPasswordAsks,
    signInPasswordElsewhere,
    signInShortHint,
    tokenFacts,
    watchButtonRowFit,
    withApp,
    type SignInTileField,
    type SignInTileRemoval,
    type SignInWaitingCard,
  } from "@glimstone/core";
  import Badge from "./Badge.svelte";
  import Button from "./Button.svelte";
  import Card from "./Card.svelte";
  import ConnectionRow, { type ConnectionAction } from "./ConnectionRow.svelte";
  import EmptyState from "./EmptyState.svelte";
  import FieldRow from "./FieldRow.svelte";
  import FieldRowGroup from "./FieldRowGroup.svelte";
  import PasswordField from "./PasswordField.svelte";
  import SignInTileWindow from "./SignInTileWindow.svelte";
  import Toggle from "./Toggle.svelte";
  import { useConfirm } from "./confirm.svelte.js";
  import { glyphFor, IconCancel } from "./glyphs.js";

  // The settings tile "Sign-in" ("The sign-in tile" in the design language):
  // one card with the password, two-factor, the passkeys and the switches for the
  // question before sensitive changes and the sign-in itself, with the app's own
  // rows after them, then a card each for the sessions, API tokens, sign-in
  // services and accounts.
  // The flow lives in the core and talks to the kit through the client, so the
  // tile reads what it shows itself; the app hands in the client and its words.
  let {
    api,
    text,
    lang,
    app,
    providers,
    cards = SIGN_IN_TILE_CARDS,
    scopes = ["read", "all"],
    notify,
    returnTo,
    arrived,
    onLeave,
    time,
    children,
    belowSignIn,
    hueStart = 0,
    labelKeys,
  }: SignInTileProps = $props();

  const flow = createSignInTileFlow(() => ({ api, text, lang, cards, scopes, notify, returnTo, onLeave, providers }));
  let s = $state.raw(flow.state());
  onDestroy(flow.subscribe(() => (s = flow.state())));
  onMount(() => flow.start());
  $effect(() => {
    const code = arrived;
    if (code) untrack(() => flow.arrive(code));
  });
  const refusals = $derived(s.refusal?.count);
  $effect(() => {
    void refusals;
    return untrack(() => showTileRefusal(s.refusal));
  });
  const ask = useConfirm({
    get title() {
      return text.confirm;
    },
    get cancel() {
      return text.cancel;
    },
    get confirm() {
      return text.confirm;
    },
  });

  const keys = $derived({ ...SIGN_IN_TILE_KEYS, ...labelKeys });
  const when = $derived(time ?? signInWhen(lang));
  const eye = $derived({ show: text.show, hide: text.hide, confirm: text.confirmPassword, again: text.again, mismatch: text.mismatch });
  const err = (field: SignInTileField) => (s.invalid?.field === field ? s.invalid.message : undefined);
  const shown = $derived(signInTileCards(s, cards, app));
  const waysIn = $derived(shown.filter((c) => SIGN_IN_TILE_ROWS.includes(c)));
  const lists = $derived(shown.filter((c) => !SIGN_IN_TILE_ROWS.includes(c)));
  const notice = (card: SignInWaitingCard) => signInCardNotice(text, s, card);
  const elsewhere = $derived(signInPasswordElsewhere(text, s));
  const had = $derived(!!s.me?.password);
  const asks = $derived(waysIn.includes("askPassword") || signInPasswordAsks(s, cards));
  const glyph = (key: string) => glyphFor(key)!;
  // The words of a row's own buttons: a service's test, edit and remove, and a passkey's rename in place of edit.
  const rowText = (edit = text.services.edit) => ({ test: text.services.test, edit, remove: text.remove });

  const passwordActions = $derived.by((): ConnectionAction[] => {
    if (s.editing) return [];
    const t = text.password;
    const edit = { id: "edit-password", label: had ? t.change : t.add, labelKey: had ? keys.change : keys.setPassword, onClick: flow.editPassword };
    return had ? [{ id: "ask-remove-password", label: t.remove, labelKey: keys.removePassword, onClick: flow.askRemovePassword }, edit] : [edit];
  });

  function remove(what: SignInTileRemoval, id: string, name: string) {
    const q = removalQuestion(text, what, name);
    void ask.confirm(q.message, { confirmLabel: q.confirm, confirmLabelKey: keys.remove }).then((yes) => {
      if (yes) void flow.remove(what, id);
    });
  }
</script>

<!-- A card that waits for a password draws the empty state its list would, with its picture of the card waiting,
     over its button greyed where it has one. -->
{#snippet cardNotice(card: SignInWaitingCard)}
  {@const n = notice(card)!}
  {@const w = signInCardWaiting(text, s, card)}
  {#if w}
    <div class="glim-signin-tile-body">
      <EmptyState nested art={signInCardArt(card, s)} title={n.title} />
      <div class="glim-signin-tile-foot glim-empty-foot">
        <Button label={w.label} labelKey={keys[w.key]} disabled title={n.title} />
      </div>
    </div>
  {:else}
    <EmptyState nested art={signInCardArt(card, s)} title={n.title} />
  {/if}
{/snippet}

{#snippet passwordRow()}
  {@const t = text.password}
  {#if elsewhere}
    <p class="glim-signin-tile-text">{elsewhere}</p>
  {:else}
    <ConnectionRow
      name={t.title}
      mark={glyph(keys.setPassword)}
      status={s.me?.via === "open" ? t.openHint : fill(t.hint, { min: s.offer?.minPassword ?? 12 })}
      text={rowText()}
      data-signin-row="password"
      class={had ? undefined : "glim-connection--idle"}
      actions={passwordActions}
    />
    {#if s.editing}
      <FieldRowGroup>
        {#if had}
          <FieldRow label={t.current}>
            <PasswordField autocomplete="current-password" value={s.draft.current} oninput={(e) => flow.set("current", e.currentTarget.value)} text={eye} error={err("current")} />
          </FieldRow>
        {/if}
        <FieldRow label={t.next}>
          <PasswordField
            confirm
            value={s.draft.next}
            oninput={(e) => flow.set("next", e.currentTarget.value)}
            onConfirmedChange={flow.setConfirmed}
            text={eye}
            error={err("next")}
            note={signInShortHint(t.shortHint, s.draft.next, s.offer?.minPassword ?? 12)}
          />
        </FieldRow>
        <div {@attach watchButtonRowFit} class="glim-signin-tile-foot">
          <Button label={text.cancel} labelKey="common.cancel" glyph={IconCancel} onClick={flow.cancelPassword} />
          <Button
            label={t.save}
            labelKey={keys.savePassword}
            tone="accent"
            busy={s.busy === "save-password"}
            disabled={!s.confirmed || (had && s.draft.current === "")}
            data-signin-tile="save-password"
            onClick={() => void flow.savePassword()}
          />
        </div>
      </FieldRowGroup>
    {/if}
  {/if}
{/snippet}

{#snippet twoFactorRow()}
  {@const t = text.twoFactor}
  {@const why = notice("twoFactor")?.title}
  {@const on = !!s.me?.twoFactor}
  {#snippet badges()}<Badge size="small" tone="ok">{t.on}</Badge>{/snippet}
  <ConnectionRow
    name={t.title}
    mark={glyph(keys.setUp)}
    status={why ?? (on ? `${t.codesLeft}: ${plural(lang, t.codesLeftValue, s.me?.recoveryLeft ?? 0)}` : t.hint)}
    badges={on ? badges : undefined}
    text={rowText()}
    data-signin-row="twoFactor"
    class={on ? undefined : "glim-connection--idle"}
    actions={on
      ? [
          { id: "two-factor-codes", label: t.newCodes, labelKey: keys.newCodes, busy: s.busy === "two-factor-codes", onClick: () => void flow.newCodes() },
          { id: "ask-two-factor-off", label: t.turnOff, labelKey: keys.turnOff, onClick: flow.askTwoFactorOff },
        ]
      : [{ id: "two-factor-set-up", label: t.setUp, labelKey: keys.setUp, busy: s.busy === "two-factor-set-up", disabled: !!why, onClick: () => void flow.setUpTwoFactor() }]}
  />
{/snippet}

{#snippet passkeyRows()}
  {@const t = text.passkeys}
  {@const why = notice("passkeys")?.title ?? (s.passkeysHere ? undefined : t.unavailable)}
  <ConnectionRow
    name={t.title}
    mark={glyph(keys.passkey)}
    status={why ?? t.hint}
    text={rowText()}
    data-signin-row="passkeys"
    class={s.passkeys.length > 0 ? undefined : "glim-connection--idle"}
    actions={[{ id: "passkey-ask-add", label: t.add, labelKey: keys.add, disabled: !!why, onClick: () => flow.askAddPasskey() }]}
  />
  {#if s.passkeys.length > 0}
    <div class="glim-signin-tile-rows glim-signin-tile-rows--under">
      {#each s.passkeys as p (p.id)}
        {@const facts = passkeyFacts(text, p, when)}
        <ConnectionRow
          name={p.name}
          mark={glyph(keys.passkey)}
          status={facts.added}
          text={rowText(t.rename)}
          labelKeys={{ edit: keys.rename, remove: keys.remove }}
          onEdit={() => flow.askRenamePasskey(p.id)}
          onRemove={() => remove("passkey", p.id, p.name)}
        >
          <p class="glim-connection-status">{facts.more}</p>
        </ConnectionRow>
      {/each}
    </div>
  {/if}
{/snippet}

{#snippet signInSwitchRow()}
  {@const t = componentText(lang).signInSwitch}
  {@const on = !!s.settings?.signIn}
  <FieldRow label={t.label} hint={withApp(t.hint, app!)} data-signin-row="signIn">
    <Toggle bind:checked={() => on, (next) => void flow.setSignIn(next)} data-signin-tile="sign-in" />
  </FieldRow>
  {#if !on}<p class="glim-signin-tile-text">{withApp(t.off, app!)}</p>{/if}
{/snippet}

<div data-glim="SignInTile" class="glim-signin-tile">
  {#if waysIn.length > 0}
    <Card title={componentText(lang).signInSwitch.title} hueIndex={hueStart} data-signin-card="signIn">
      <div class="glim-signin-tile-body">
        {#if waysIn.some((c) => c !== "askPassword" && c !== "signIn")}
          <div class="glim-signin-tile-rows">
            {#if waysIn.includes("password")}{@render passwordRow()}{/if}
            {#if waysIn.includes("twoFactor")}{@render twoFactorRow()}{/if}
            {#if waysIn.includes("passkeys")}{@render passkeyRows()}{/if}
          </div>
        {/if}
        {#if asks || waysIn.includes("signIn") || children}
          <FieldRowGroup>
            {#if asks}
              <FieldRow label={text.askPassword.label} hint={text.askPassword.when} data-signin-row="askPassword">
                <Toggle bind:checked={() => !!s.settings?.askPassword, (on) => void flow.setAskPassword(on)} refused={notice("askPassword")?.title} data-signin-tile="ask-password" />
              </FieldRow>
            {/if}
            {#if waysIn.includes("signIn")}{@render signInSwitchRow()}{/if}
            {@render children?.()}
          </FieldRowGroup>
        {/if}
      </div>
    </Card>
  {/if}
  {@render belowSignIn?.()}
  {#each lists as c, i (c)}
    {@const hue = hueStart + i + (waysIn.length > 0 ? 1 : 0) + (belowSignIn ? 1 : 0)}
    {#if c === "sessions"}
      {@const t = text.sessions}
      <Card title={t.title} hint={t.hint} hueIndex={hue} data-signin-card="sessions">
        {#if notice("sessions")}
          {@render cardNotice("sessions")}
        {:else}
          <div class="glim-signin-tile-body">
            <div class="glim-signin-tile-rows">
              {#each s.sessions as x (x.id)}
                {@const device = signInDevice(x.agent, t)}
                {#snippet badges()}<Badge size="small" tone="active">{t.current}</Badge>{/snippet}
                <ConnectionRow
                  name={device.name}
                  mark={glyph(device.phone ? keys.phone : keys.laptop)}
                  status={sessionFacts(text, x, s.serviceLabels, when).join(" · ")}
                  badges={x.current ? badges : undefined}
                  text={rowText()}
                  actions={x.current ? [] : [{ id: "end", label: t.end, labelKey: keys.end, busy: s.busy === `session-end-${x.id}`, onClick: () => void flow.endSession(x.id) }]}
                />
              {/each}
            </div>
            {#if s.sessions.some((x) => !x.current)}
              <div class="glim-signin-tile-foot glim-empty-foot">
                <Button
                  label={t.endOthers}
                  labelKey={keys.endOthers}
                  busy={s.busy === "sessions-end-others"}
                  data-signin-tile="sessions-end-others"
                  onClick={() => void flow.endOtherSessions()}
                />
              </div>
            {/if}
          </div>
        {/if}
      </Card>
    {:else if c === "tokens"}
      {@const t = text.tokens}
      <Card title={t.title} hint={t.hint} hueIndex={hue} data-signin-card="tokens">
        {#if notice("tokens")}
          {@render cardNotice("tokens")}
        {:else}
          <div class="glim-signin-tile-body">
            {#if s.tokens.length > 0}
              <div class="glim-signin-tile-rows">
                {#each s.tokens as k (k.id)}
                  {#snippet scopes()}
                    {#each k.scopes as scope (scope)}<Badge size="small">{t.scopes[scope] ?? scope}</Badge>{/each}
                  {/snippet}
                  <ConnectionRow
                    name={k.name}
                    mark={glyph(keys.token)}
                    status={tokenFacts(text, k, when).join(" · ")}
                    badges={k.scopes.length > 0 ? scopes : undefined}
                    text={rowText()}
                    actions={[{ id: "revoke", label: t.revoke, labelKey: keys.revoke, onClick: () => remove("token", k.id, k.name) }]}
                  />
                {/each}
              </div>
            {:else}
              <EmptyState nested art={signInCardArt("tokens", s)} title={t.none} />
            {/if}
            <div class="glim-signin-tile-foot glim-empty-foot">
              <Button label={t.create} labelKey={keys.createToken} data-signin-tile="token-ask" onClick={flow.askToken} />
            </div>
          </div>
        {/if}
      </Card>
    {:else if c === "services"}
      {@const t = text.services}
      <Card title={t.title} hint={t.hint} hueIndex={hue} data-signin-card="services">
        {#if notice("services")}
          {@render cardNotice("services")}
        {:else}
          <div class="glim-signin-tile-body">
            {#if (s.services?.length ?? 0) > 0}
              <div class="glim-signin-tile-rows">
                {#each s.services ?? [] as x (x.id)}
                  {@const badge = signInServiceBadge(text, x)}
                  {@const label = signInServiceLabel(x, providers, text)}
                  {@const mine = !x.fromConfig}
                  {#snippet stands()}{#if badge}<Badge size="small" tone={badge.tone}>{badge.label}</Badge>{/if}{/snippet}
                  {#snippet shown()}
                    <Toggle
                      bind:checked={() => x.on, (on) => void flow.setServiceOn(x.id, on)}
                      label={t.show}
                      hideLabel
                      refused={!x.tested || x.paused ? t.mustTest : undefined}
                      data-signin-tile={`service-on-${x.id}`}
                    />
                  {/snippet}
                  <ConnectionRow
                    name={label.name}
                    mark={label.mark ?? glyph(keys.service)}
                    status={signInServiceStatus(text, x, when)}
                    badges={badge ? stands : undefined}
                    data-signin-service={x.provider}
                    control={mine ? shown : undefined}
                    text={rowText()}
                    labelKeys={{ test: keys.test, edit: keys.edit, remove: keys.remove }}
                    actions={signInServiceActions(text, x, s, keys.turnOn, (id) => void flow.confirmService(id))}
                    test={s.rowTests[x.id]}
                    onTest={mine ? () => void flow.testService(x.id) : undefined}
                    onEdit={mine ? () => flow.editService(x.id) : undefined}
                    onRemove={mine ? () => remove("service", x.id, label.name) : undefined}
                  />
                {/each}
              </div>
            {:else}
              <EmptyState nested art={signInCardArt("services", s)} title={t.none} />
            {/if}
            <div class="glim-signin-tile-foot glim-empty-foot">
              <Button label={t.add} labelKey={keys.addService} data-signin-tile="service-pick" onClick={flow.pickService} />
            </div>
          </div>
        {/if}
      </Card>
    {:else}
      {@const t = text.accounts}
      <Card title={t.title} hint={t.hint} hueIndex={hue} data-signin-card="accounts">
        {#if notice("accounts")}
          {@render cardNotice("accounts")}
        {:else}
          <div class="glim-signin-tile-rows">
            {#each s.accounts ?? [] as a (a.id)}
              {@const mine = a.owner || a.id === s.me?.account}
              {#snippet badges()}
                {#if a.owner}<Badge size="small">{t.owner}</Badge>{/if}
                {#if a.blocked}<Badge size="small" tone="warn">{t.blocked}</Badge>{/if}
              {/snippet}
              <ConnectionRow
                name={a.name}
                mark={glyph(keys.account)}
                status={accountFacts(text, a, s.serviceLabels, when).join(" · ")}
                badges={a.owner || a.blocked ? badges : undefined}
                text={rowText()}
                labelKeys={{ remove: keys.remove }}
                actions={mine
                  ? []
                  : [
                      {
                        id: "block",
                        label: a.blocked ? t.unblock : t.block,
                        labelKey: a.blocked ? keys.unblock : keys.block,
                        busy: s.busy === `account-block-${a.id}`,
                        onClick: () => void flow.block(a.id, !a.blocked),
                      },
                    ]}
                onRemove={mine ? undefined : () => remove("account", a.id, a.name)}
              />
            {/each}
          </div>
        {/if}
      </Card>
    {/if}
  {/each}
  {#if s.window}
    <SignInTileWindow {flow} flowState={s} {api} {text} {lang} {scopes} {providers} {keys} />
  {/if}
  <ask.confirmDialog />
</div>
