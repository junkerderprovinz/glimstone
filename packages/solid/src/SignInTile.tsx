import { createEffect, createMemo, createSignal, For, Match, mergeProps, on, onCleanup, onMount, Show, Switch, type Accessor, type Component, type JSX } from "solid-js";
import { Dynamic } from "solid-js/web";
import {
  accountFacts,
  componentText,
  createSignInTileFlow,
  fill,
  passkeyFacts,
  passwordGoes,
  qrCode,
  removalQuestion,
  sessionFacts,
  showTileFocus,
  showTileRefusal,
  SIGN_IN_TILE_CARDS,
  SIGN_IN_TILE_KEYS,
  SIGN_IN_TILE_ROWS,
  SIGN_IN_TOKEN_LIVES,
  signInDevice,
  signInPasskeyName,
  signInPasswordActions,
  signInTwoFactorRow,
  signInRedirectAddress,
  signInScopeItems,
  signInServiceActions,
  signInServiceBadge,
  signInServiceLabel,
  signInRoleItems,
  signInServiceName,
  signInServicePicker,
  signInServiceQuiet,
  signInServiceStatus,
  signInTestLabel,
  signInTileCards,
  signInWhen,
  signInCardArt,
  signInCardNotice,
  signInCardWaiting,
  signInShortHint,
  signInWaysIn,
  tokenFacts,
  watchButtonRowFit,
  withApp,
  type Catalog,
  type ConnectionAction,
  type EmptyArtName,
  type SignInApi,
  type SignInTileCard,
  type SignInTileField,
  type SignInTileFlow,
  type SignInTileLabelKeys,
  type SignInTileRemoval,
  type SignInTileState,
  type SignInTileText,
  type SignInTileWindow,
  type SignInWaitingCard,
  type SignInWay,
  type ToastSeverity,
} from "@glimstone/core";
import { Accordion } from "./Accordion.tsx";
import { Badge } from "./Badge.tsx";
import { Button } from "./Button.tsx";
import { Card } from "./Card.tsx";
import { CopyField } from "./CopyField.tsx";
import { EmptyState } from "./EmptyState.tsx";
import { FieldRow } from "./FieldRow.tsx";
import { FieldRowGroup } from "./FieldRowGroup.tsx";
import { ConnectionRow } from "./ConnectionRow.tsx";
import { glyphFor, IconCancel, IconCheck, IconClose } from "./glyphs.tsx";
import { PasswordField } from "./PasswordField.tsx";
import { PickerWindow } from "./PickerWindow.tsx";
import { Selector } from "./Selector.tsx";
import { TextField } from "./TextField.tsx";
import { Toggle } from "./Toggle.tsx";
import { useConfirm } from "./useConfirm.tsx";
import { Window, type WindowAction } from "./Window.tsx";

export type { SignInTileCard, SignInTileLabelKeys, SignInTileText } from "@glimstone/core";

// The settings tile "Sign-in" ("The sign-in tile" in the design language):
// one card with the password, two-factor, the passkeys and the switches for the
// question before sensitive changes and the sign-in itself, with the app's own
// rows after them, then a card each for the sessions, API tokens, sign-in
// services and accounts.
// The flow lives in the core and talks to the kit through the client, so the
// tile reads what it shows itself; the app hands in the client and its words.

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
  children?: JSX.Element;
  /** Ways in of the app's own, such as unlocking with a fingerprint or face, as rows after the passkeys. */
  ways?: JSX.Element;
  /** Buttons that set up those ways, at the end of the empty card's foot. One that has to wait is greyed, with its reason. */
  addWays?: JSX.Element;
  /** A card of the app's own right under the sign-in card, such as its encryption. The cards after it move one hue on. */
  belowSignIn?: JSX.Element;
  /** The encryption card's recovery codes also stand in for the second factor, so the two-factor row neither counts codes nor makes new ones. */
  oneSetOfCodes?: boolean;
  /** The rainbow position the first card takes. */
  hueStart?: number;
  labelKeys?: Partial<SignInTileLabelKeys>;
}

type Own = SignInTileProps & { cards: readonly SignInTileCard[]; scopes: string[]; hueStart: number };

interface Ctx {
  s: Accessor<SignInTileState>;
  flow: SignInTileFlow;
  own: Own;
  keys: Accessor<SignInTileLabelKeys>;
  when: (iso: string) => string;
  eye: Accessor<{ show: string; hide: string; confirm: string; again: string; mismatch: string }>;
  err: (field: SignInTileField) => string | undefined;
  ask: (what: SignInTileRemoval, id: string, name: string) => void;
}

const enter = (run: () => void) => (e: KeyboardEvent) => {
  if (e.key === "Enter") {
    e.preventDefault();
    run();
  }
};

export function SignInTile(props: SignInTileProps) {
  const own: Own = mergeProps({ cards: SIGN_IN_TILE_CARDS, scopes: ["read", "all"], hueStart: 0 } as { cards: readonly SignInTileCard[]; scopes: string[]; hueStart: number }, props);
  const flow = createSignInTileFlow(() => own);
  const [s, setS] = createSignal(flow.state());
  onCleanup(flow.subscribe(() => setS(flow.state())));
  onMount(() => onCleanup(flow.start()));
  createEffect(
    on(
      () => own.arrived,
      (code) => {
        if (code) flow.arrive(code);
      },
    ),
  );
  createEffect(on(() => s().refusal?.count, () => onCleanup(showTileRefusal(s().refusal))));
  let root!: HTMLDivElement;
  createEffect(on(() => s().focus?.count, () => showTileFocus(root, s().focus)));
  const { confirm, confirmDialog } = useConfirm({ title: own.text.confirm, cancel: own.text.cancel, confirm: own.text.confirm });

  const keys = createMemo(() => ({ ...SIGN_IN_TILE_KEYS, ...own.labelKeys }));
  const when = createMemo(() => own.time ?? signInWhen(own.lang));
  const ctx: Ctx = {
    s,
    flow,
    own,
    keys,
    when: (iso) => when()(iso),
    eye: () => ({ show: own.text.show, hide: own.text.hide, confirm: own.text.confirmPassword, again: own.text.again, mismatch: own.text.mismatch }),
    err: (field) => {
      const invalid = s().invalid;
      return invalid?.field === field ? invalid.message : undefined;
    },
    ask: (what, id, name) => {
      const q = removalQuestion(own.text, what, name);
      void confirm(q.message, { confirmLabel: q.confirm, confirmLabelKey: keys().remove }).then((yes) => {
        if (yes) void flow.remove(what, id);
      });
    },
  };

  const shown = createMemo(() => signInTileCards(s(), own.cards, own.app));
  const waysIn = createMemo(() => shown().filter((c) => SIGN_IN_TILE_ROWS.includes(c)));
  const lists = createMemo(() => shown().filter((c): c is ListCard => c in LISTS));

  return (
    <div ref={root} data-glim="SignInTile" class="glim-signin-tile">
      <Show when={waysIn().length > 0}>
        <WaysInCard ctx={ctx} shown={waysIn()} hue={own.hueStart} />
      </Show>
      {props.belowSignIn}
      <For each={lists()}>{(c, i) => <Dynamic component={LISTS[c]} ctx={ctx} hue={own.hueStart + i() + (waysIn().length > 0 ? 1 : 0) + ("belowSignIn" in props ? 1 : 0)} />}</For>
      <TileWindow ctx={ctx} />
      {confirmDialog}
    </div>
  );
}

type CardProps = { ctx: Ctx; hue: number };

// The words of a row's own buttons: a service's test, edit and remove, and a passkey's rename in place of edit.
function rowText(text: SignInTileText, edit = text.services.edit) {
  return { test: text.services.test, edit, remove: text.remove };
}

// A card that waits for a password draws the empty state its list would, with its picture of the card waiting.
function Notice(props: { notice: { title: string }; art: EmptyArtName; button?: { label: string; labelKey: string } | null }) {
  return (
    <Show when={props.button} fallback={<EmptyState nested art={props.art} title={props.notice.title} />}>
      {(button) => (
        <div class="glim-signin-tile-body">
          <EmptyState nested art={props.art} title={props.notice.title} />
          <div class="glim-signin-tile-foot glim-empty-foot">
            <Button label={button().label} labelKey={button().labelKey} disabled title={props.notice.title} />
          </div>
        </div>
      )}
    </Show>
  );
}

function waitingButton({ s, own, keys }: Ctx, card: SignInWaitingCard) {
  const w = signInCardWaiting(own.text, s(), card);
  return w && { label: w.label, labelKey: keys()[w.key] };
}

function WaysInCard(props: CardProps & { shown: readonly SignInTileCard[] }) {
  const { s, own, keys, flow } = props.ctx;
  const view = createMemo(() => signInWaysIn({ text: own.text, s: s(), cards: own.cards, keys: keys(), flow }, props.shown));
  const has = (way: SignInWay) => view().rows.includes(way);
  return (
    <Card title={componentText(own.lang).signInSwitch.title} hint={view().hint} hueIndex={props.hue} data-signin-card="signIn">
      <div class="glim-signin-tile-body">
        <Show when={view().empty}>{(empty) => <EmptyState nested art={empty().art} title={empty().title} />}</Show>
        <Show when={view().line || view().form || view().rows.length > 0}>
          <div class="glim-signin-tile-rows">
            <Show when={view().line}>{(line) => <p class="glim-signin-tile-text">{line()}</p>}</Show>
            <Show when={has("password")}>
              <PasswordRow ctx={props.ctx} />
            </Show>
            <Show when={view().form}>
              <PasswordForm ctx={props.ctx} had={has("password")} />
            </Show>
            <Show when={has("twoFactor")}>
              <TwoFactorRow ctx={props.ctx} />
            </Show>
            <Show when={has("passkeys")}>
              <PasskeyRows ctx={props.ctx} />
            </Show>
            {own.ways}
          </div>
        </Show>
        <Show when={view().asks || props.shown.includes("signIn") || "children" in own}>
          <FieldRowGroup>
            <Show when={view().asks}>
              <AskPasswordRow ctx={props.ctx} />
            </Show>
            <Show when={props.shown.includes("signIn")}>
              <SignInSwitchRow ctx={props.ctx} />
            </Show>
            {own.children}
          </FieldRowGroup>
        </Show>
        <Show when={view().foot.length > 0}>
          <div ref={(el) => onMount(() => onCleanup(watchButtonRowFit(el)))} class="glim-signin-tile-foot glim-empty-foot">
            {/* The buttons are made anew with every state, so each is kept by its id. */}
            <For each={view().foot.map((b) => b.id)}>
              {(id) => {
                const b = createMemo<ConnectionAction<never>>((was) => view().foot.find((x) => x.id === id) ?? was!);
                return <Button label={b().label} labelKey={b().labelKey} busy={b().busy} disabled={b().disabled} title={b().title} data-signin-tile={id} onClick={b().onClick} />;
              }}
            </For>
            <Show when={view().empty}>{own.addWays}</Show>
          </div>
        </Show>
      </div>
    </Card>
  );
}

type RowProps = { ctx: Ctx };

function PasswordRow(props: RowProps) {
  const { s, flow, own, keys } = props.ctx;
  const t = () => own.text.password;
  return (
    <ConnectionRow
      name={t().title}
      mark={glyphFor(keys().setPassword)}
      hint={fill(t().hint, { min: s().offer?.minPassword ?? 12 })}
      text={rowText(own.text)}
      data-signin-row="password"
      actions={signInPasswordActions(own.text, s(), keys(), flow)}
    />
  );
}

function PasswordForm(props: RowProps & { had: boolean }) {
  const { s, flow, own, keys, eye, err } = props.ctx;
  const t = () => own.text.password;
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        void flow.savePassword();
      }}
    >
      <FieldRowGroup>
        <Show when={props.had}>
          <FieldRow label={t().current}>
            <PasswordField autocomplete="current-password" value={s().draft.current} onInput={(e) => flow.set("current", e.currentTarget.value)} text={eye()} error={err("current")} data-signin-tile="current-password" />
          </FieldRow>
        </Show>
        <FieldRow label={t().next}>
          <PasswordField
            confirm
            data-signin-tile="new-password"
            value={s().draft.next}
            onInput={(e) => flow.set("next", e.currentTarget.value)}
            onConfirmedChange={flow.setConfirmed}
            text={eye()}
            error={err("next")}
            note={signInShortHint(t().shortHint, s().draft.next, s().offer?.minPassword ?? 12)}
          />
        </FieldRow>
        <div ref={(el) => onMount(() => onCleanup(watchButtonRowFit(el)))} class="glim-signin-tile-foot">
          <Button label={own.text.cancel} labelKey="common.cancel" glyph={<IconCancel />} onClick={flow.cancelPassword} />
          <Button
            type="submit"
            label={t().save}
            labelKey={keys().savePassword}
            tone="accent"
            busy={s().busy === "save-password"}
            disabled={!s().confirmed || (props.had && s().draft.current === "")}
            data-signin-tile="save-password"
          />
        </div>
      </FieldRowGroup>
    </form>
  );
}

function AskPasswordRow(props: RowProps) {
  const { s, flow, own } = props.ctx;
  return (
    <FieldRow label={own.text.askPassword.label} hint={own.text.askPassword.when} data-signin-row="askPassword">
      <Toggle checked={!!s().settings?.askPassword} onChange={(on) => void flow.setAskPassword(on)} data-signin-tile="ask-password" />
    </FieldRow>
  );
}

function SignInSwitchRow(props: RowProps) {
  const { s, flow, own } = props.ctx;
  const t = () => componentText(own.lang).signInSwitch;
  const on = () => !!s().settings?.signIn;
  return (
    <>
      <FieldRow label={t().label} hint={withApp(t().hint, own.app!)} data-signin-row="signIn">
        <Toggle checked={on()} onChange={(next) => void flow.setSignIn(next)} data-signin-tile="sign-in" />
      </FieldRow>
      <Show when={!on()}>
        <p class="glim-signin-tile-text">{withApp(t().off, own.app!)}</p>
      </Show>
    </>
  );
}

function TwoFactorRow(props: RowProps) {
  const { s, flow, own, keys } = props.ctx;
  const t = () => own.text.twoFactor;
  const row = () => signInTwoFactorRow(own.text, own.lang, s(), keys(), flow, own.oneSetOfCodes ?? false);
  return (
    <ConnectionRow
      name={t().title}
      mark={glyphFor(keys().setUp)}
      status={row().status}
      badges={
        <Badge size="small" tone="ok">
          {t().on}
        </Badge>
      }
      text={rowText(own.text)}
      data-signin-row="twoFactor"
      actions={row().actions}
    />
  );
}

function PasskeyRows(props: RowProps) {
  const { s, flow, own, keys, when, ask } = props.ctx;
  const t = () => own.text.passkeys;
  return (
    <div class="glim-signin-tile-rows" data-signin-list="passkeys">
      <For each={s().passkeys}>
        {(p) => (
          <ConnectionRow
            name={signInPasskeyName(own.text, p)}
            mark={glyphFor(keys().passkey)}
            status={passkeyFacts(own.text, p, when).added}
            text={rowText(own.text, t().rename)}
            labelKeys={{ edit: keys().rename, remove: keys().remove }}
            onEdit={() => flow.askRenamePasskey(p.id)}
            onRemove={() => ask("passkey", p.id, signInPasskeyName(own.text, p))}
          >
            <p class="glim-connection-status">{passkeyFacts(own.text, p, when).more}</p>
          </ConnectionRow>
        )}
      </For>
    </div>
  );
}

function SessionsCard(props: CardProps) {
  const { s, flow, own, keys, when } = props.ctx;
  const t = () => own.text.sessions;
  const others = () => s().sessions.some((x) => !x.current);
  return (
    <Card title={t().title} hint={t().hint} hueIndex={props.hue} data-signin-card="sessions">
      <Show when={!signInCardNotice(own.text, s(), "sessions")} fallback={<Notice notice={signInCardNotice(own.text, s(), "sessions")!} art={signInCardArt("sessions", s())} button={waitingButton(props.ctx, "sessions")} />}>
        <div class="glim-signin-tile-body">
          <div class="glim-signin-tile-rows">
            <For each={s().sessions}>
              {(x) => {
                const device = () => signInDevice(x.agent, t());
                return (
                  <ConnectionRow
                    name={device().name}
                    mark={glyphFor(device().phone ? keys().phone : keys().laptop)}
                    status={sessionFacts(own.text, x, s().serviceLabels, when).join(" · ")}
                    badges={
                      <Show when={x.current}>
                        <Badge size="small" tone="active">
                          {t().current}
                        </Badge>
                      </Show>
                    }
                    text={rowText(own.text)}
                    actions={x.current ? [] : [{ id: "end", label: t().end, labelKey: keys().end, busy: s().busy === `session-end-${x.id}`, onClick: () => void flow.endSession(x.id) }]}
                  />
                );
              }}
            </For>
          </div>
          <Show when={others()}>
            <div class="glim-signin-tile-foot glim-empty-foot">
              <Button label={t().endOthers} labelKey={keys().endOthers} busy={s().busy === "sessions-end-others"} data-signin-tile="sessions-end-others" onClick={() => void flow.endOtherSessions()} />
            </div>
          </Show>
        </div>
      </Show>
    </Card>
  );
}

function TokensCard(props: CardProps) {
  const { s, flow, own, keys, when, ask } = props.ctx;
  const t = () => own.text.tokens;
  return (
    <Card title={t().title} hint={t().hint} hueIndex={props.hue} data-signin-card="tokens">
      <Show when={!signInCardNotice(own.text, s(), "tokens")} fallback={<Notice notice={signInCardNotice(own.text, s(), "tokens")!} art={signInCardArt("tokens", s())} />}>
        <div class="glim-signin-tile-body">
          <Show when={s().tokens.length > 0} fallback={<EmptyState nested art={signInCardArt("tokens", s())} title={t().none} />}>
            <div class="glim-signin-tile-rows">
              <For each={s().tokens}>
                {(k) => (
                  <ConnectionRow
                    name={k.name}
                    mark={glyphFor(keys().token)}
                    status={tokenFacts(own.text, k, when).join(" · ")}
                    badges={
                      <Show when={k.scopes.length > 0}>
                        <For each={k.scopes}>
                          {(scope) => (
                            <Badge size="small">
                              {t().scopes[scope] ?? scope}
                            </Badge>
                          )}
                        </For>
                      </Show>
                    }
                    text={rowText(own.text)}
                    actions={[{ id: "revoke", label: t().revoke, labelKey: keys().revoke, onClick: () => ask("token", k.id, k.name) }]}
                  />
                )}
              </For>
            </div>
          </Show>
          <div class="glim-signin-tile-foot glim-empty-foot">
            <Button label={t().create} labelKey={keys().createToken} data-signin-tile="token-ask" onClick={flow.askToken} />
          </div>
        </div>
      </Show>
    </Card>
  );
}

function ServicesCard(props: CardProps) {
  const { s, flow, own, keys, when, ask } = props.ctx;
  const t = () => own.text.services;
  return (
    <Card title={t().title} hint={t().hint} hueIndex={props.hue} data-signin-card="services">
      <Show when={!signInCardNotice(own.text, s(), "services")} fallback={<Notice notice={signInCardNotice(own.text, s(), "services")!} art={signInCardArt("services", s())} />}>
        <div class="glim-signin-tile-body">
          <Show when={(s().services?.length ?? 0) > 0} fallback={<EmptyState nested art={signInCardArt("services", s())} title={t().none} />}>
            <div class="glim-signin-tile-rows">
              <For each={s().services ?? []}>
                {(x) => {
                  const badge = () => signInServiceBadge(own.text, x);
                  const label = () => signInServiceLabel(x, own.providers, own.text);
                  const mine = !x.fromConfig;
                  return (
                    <ConnectionRow
                      name={label().name}
                      mark={label().mark ?? glyphFor(keys().service)}
                      status={signInServiceStatus(own.text, x, when)}
                      badges={
                        <Show when={badge()}>
                          {(b) => (
                            <Badge size="small" tone={b().tone}>
                              {b().label}
                            </Badge>
                          )}
                        </Show>
                      }
                      data-signin-service={x.provider}
                      control={
                        <Show when={mine}>
                          <Toggle
                            checked={x.on}
                            label={t().show}
                            hideLabel
                            refused={!x.tested || x.paused ? t().mustTest : undefined}
                            onChange={(on) => void flow.setServiceOn(x.id, on)}
                            data-signin-tile={`service-on-${x.id}`}
                          />
                        </Show>
                      }
                      text={rowText(own.text)}
                      labelKeys={{ test: keys().test, edit: keys().edit, remove: keys().remove }}
                      actions={signInServiceActions<JSX.Element>(own.text, x, s(), keys().turnOn, (id) => void flow.confirmService(id))}
                      test={s().rowTests[x.id]}
                      onTest={mine ? () => void flow.testService(x.id) : undefined}
                      onEdit={mine ? () => flow.editService(x.id) : undefined}
                      onRemove={mine ? () => ask("service", x.id, label().name) : undefined}
                    />
                  );
                }}
              </For>
            </div>
          </Show>
          <div class="glim-signin-tile-foot glim-empty-foot">
            <Button label={t().add} labelKey={keys().addService} data-signin-tile="service-pick" onClick={flow.pickService} />
          </div>
        </div>
      </Show>
    </Card>
  );
}

function AccountsCard(props: CardProps) {
  const { s, flow, own, keys, when, ask } = props.ctx;
  const t = () => own.text.accounts;
  return (
    <Card title={t().title} hint={t().hint} hueIndex={props.hue} data-signin-card="accounts">
      <Show when={!signInCardNotice(own.text, s(), "accounts")} fallback={<Notice notice={signInCardNotice(own.text, s(), "accounts")!} art={signInCardArt("accounts", s())} />}>
        <div class="glim-signin-tile-rows">
          <For each={s().accounts ?? []}>
            {(a) => {
              const mine = () => a.owner || a.id === s().me?.account;
              return (
                <ConnectionRow
                  name={a.name}
                  mark={glyphFor(keys().account)}
                  status={accountFacts(own.text, a, s().serviceLabels, when).join(" · ")}
                  badges={
                    <Show when={a.owner || a.blocked}>
                      <Show when={a.owner}>
                        <Badge size="small">{t().owner}</Badge>
                      </Show>
                      <Show when={a.blocked}>
                        <Badge size="small" tone="warn">
                          {t().blocked}
                        </Badge>
                      </Show>
                    </Show>
                  }
                  text={rowText(own.text)}
                  labelKeys={{ remove: keys().remove }}
                  actions={
                    mine()
                      ? []
                      : [
                          {
                            id: "block",
                            label: a.blocked ? t().unblock : t().block,
                            labelKey: a.blocked ? keys().unblock : keys().block,
                            busy: s().busy === `account-block-${a.id}`,
                            onClick: () => void flow.block(a.id, !a.blocked),
                          },
                        ]
                  }
                  onRemove={mine() ? undefined : () => ask("account", a.id, a.name)}
                />
              );
            }}
          </For>
        </div>
      </Show>
    </Card>
  );
}

const LISTS = {
  sessions: SessionsCard,
  tokens: TokensCard,
  services: ServicesCard,
  accounts: AccountsCard,
} satisfies Partial<Record<SignInTileCard, Component<CardProps>>>;

type ListCard = keyof typeof LISTS;

type Kind = SignInTileWindow["kind"];

function TileWindow(props: { ctx: Ctx }) {
  const { s, flow, own, keys, eye, err } = props.ctx;
  const text = () => own.text;
  const open = <K extends Kind>(...kinds: K[]) => {
    const w = s().window;
    return w && (kinds as Kind[]).includes(w.kind) ? (w as Extract<SignInTileWindow, { kind: K }>) : undefined;
  };
  const words = () => ({ cancel: text().cancel, close: text().close });
  const cancel = (): WindowAction => ({ label: text().cancel, labelKey: "common.cancel", glyph: <IconCancel />, wayOut: true });
  const act = (label: string, labelKey: string, hook: string, run: () => Promise<void> | void, more: Partial<WindowAction> = {}): WindowAction => ({
    label,
    labelKey,
    busy: s().busy === hook,
    attrs: { "data-signin-tile": hook },
    onClick: () => {
      void run();
      return false;
    },
    ...more,
  });
  const copyText = () => ({ copy: text().copy, copied: text().copied });
  const goes = () => passwordGoes(text(), own.lang, s());

  // The picker's tiles change with the services alone, not with every key typed into the form.
  const services = createMemo(() => s().services);
  const picker = createMemo(() => signInServicePicker(own.providers, text(), own.lang, services(), () => glyphFor(keys().service)));
  const pickerText = () => {
    const t = text().services;
    return { search: t.search, none: t.searchNone, clear: t.clear, close: text().close, cancel: text().cancel, back: text().back };
  };

  return (
    <Switch>
      <Match when={open("removePassword")}>
        <Window
          title={text().password.removeTitle}
          text={words()}
          closeOnBackdrop={false}
          onClose={flow.close}
          actions={[cancel(), act(text().password.remove, keys().removePassword, "remove-password", flow.removePassword)]}
        >
          <div class="glim-signin-tile-body">
            <p class="glim-signin-tile-text">{goes().length > 0 ? `${text().password.removeText} ${text().password.removeGoes}` : text().password.removeText}</p>
            <Show when={goes().length > 0}>
              <ul class="glim-signin-tile-goes">
                <For each={goes()}>{(g) => <li>{g}</li>}</For>
              </ul>
            </Show>
            <FieldRow label={text().password.current}>
              <PasswordField
                autocomplete="current-password"
                value={s().draft.current}
                onInput={(e) => flow.set("current", e.currentTarget.value)}
                onKeyDown={enter(() => void flow.removePassword())}
                text={eye()}
                error={err("current")}
              />
            </FieldRow>
          </div>
        </Window>
      </Match>

      <Match when={open("twoFactorSetup", "twoFactorOff")}>
        {(w) => {
          const t = () => text().twoFactor;
          const setup = () => w().kind === "twoFactorSetup";
          const run = () => (setup() ? flow.confirmTwoFactor() : flow.turnTwoFactorOff());
          const setupWindow = () => {
            const v = w();
            return v.kind === "twoFactorSetup" ? v : undefined;
          };
          const qr = createMemo(() => {
            const v = setupWindow();
            return v ? qrCode(v.uri) : null;
          });
          const actions = () => {
            const empty = s().draft.code.trim() === "";
            return setup()
              ? [act(t().confirm, keys().confirm, "two-factor-confirm", run, { primary: true, disabled: empty })]
              : [cancel(), act(t().offConfirm, keys().turnOff, "two-factor-off", run, { disabled: empty })];
          };
          return (
            <Window title={setup() ? t().setupTitle : t().offTitle} text={words()} closeOnBackdrop={false} onClose={flow.close} actions={actions()}>
              <div class="glim-signin-tile-body">
                <Show when={!setup()}>
                  <p class="glim-signin-tile-text">{t().offText}</p>
                </Show>
                <Show when={qr()}>
                  {(code) => (
                    <svg class="glim-signin-tile-qr" viewBox={`-2 -2 ${code().size + 4} ${code().size + 4}`} role="img" aria-label={t().qr}>
                      <path d={code().path} />
                    </svg>
                  )}
                </Show>
                <Show when={setupWindow()}>{(v) => <CopyField wrap label={t().key} value={v().secret.replace(/(.{4})(?=.)/g, "$1 ")} text={copyText()} />}</Show>
                <FieldRow label={setup() ? t().code : t().offCode}>
                  <TextField
                    inputmode={setup() ? "numeric" : "text"}
                    autocomplete="one-time-code"
                    spellcheck={false}
                    width={setup() ? "short" : own.oneSetOfCodes ? "wide" : "medium"}
                    data-whole={!setup() && own.oneSetOfCodes ? "" : undefined}
                    value={s().draft.code}
                    onInput={(e) => flow.set("code", e.currentTarget.value)}
                    onKeyDown={enter(() => void run())}
                    error={err("code")}
                  />
                </FieldRow>
              </div>
            </Window>
          );
        }}
      </Match>

      <Match when={open("recoveryCodes")}>
        {(w) => {
          const t = () => text().twoFactor;
          return (
            <Window
              title={t().codesTitle}
              text={words()}
              closeOnBackdrop={false}
              onClose={flow.close}
              actions={[
                act(t().copyCodes, keys().copy, "two-factor-copy", flow.copyCodes),
                { label: t().codesSaved, labelKey: keys().confirm, primary: true, wayOut: true, attrs: { "data-signin-tile": "two-factor-saved" } },
              ]}
            >
              <div class="glim-signin-tile-body">
                <p class="glim-signin-tile-text">{t().codesText}</p>
                <ul class="glim-signin-tile-codes">
                  <For each={w().codes}>{(c) => <li>{c}</li>}</For>
                </ul>
              </div>
            </Window>
          );
        }}
      </Match>

      <Match when={open("addPasskey", "renamePasskey")}>
        {(w) => {
          const t = () => text().passkeys;
          const add = () => w().kind === "addPasskey";
          const run = () => (add() ? flow.addPasskey() : flow.renamePasskey());
          return (
            <Window
              title={add() ? t().addTitle : t().renameTitle}
              text={words()}
              closeOnBackdrop={false}
              onClose={flow.close}
              actions={[add() ? act(t().continue, keys().passkey, "passkey-add", run, { primary: true }) : act(text().save, keys().save, "passkey-rename", run, { primary: true })]}
            >
              <div class="glim-signin-tile-body">
                <FieldRow label={t().name} hint={t().nameHint}>
                  <TextField value={s().draft.name} placeholder={t().fallbackName} onInput={(e) => flow.set("name", e.currentTarget.value)} onKeyDown={enter(() => void run())} error={err("name")} />
                </FieldRow>
                <Said said={s().said} />
              </div>
            </Window>
          );
        }}
      </Match>

      <Match when={open("newToken")}>
        <Window title={text().tokens.newTitle} text={words()} closeOnBackdrop={false} onClose={flow.close} actions={[act(text().tokens.make, keys().createToken, "token-make", flow.makeToken, { primary: true })]}>
          <div class="glim-signin-tile-body">
            <Show when={s().me?.via === "open"}>
              <p class="glim-signin-tile-text">{text().tokens.openHint}</p>
            </Show>
            <FieldRowGroup>
              <FieldRow label={text().tokens.name} hint={text().tokens.nameHint}>
                <TextField value={s().draft.name} onInput={(e) => flow.set("name", e.currentTarget.value)} onKeyDown={enter(() => void flow.makeToken())} error={err("name")} />
              </FieldRow>
              <FieldRow label={text().tokens.scope}>
                <Selector activation="manual" value={s().draft.scope} onChange={(v) => flow.set("scope", v)} items={signInScopeItems(own.scopes, text().tokens.scopes)} />
              </FieldRow>
              <FieldRow label={text().tokens.lifetime}>
                <Selector
                  activation="manual"
                  value={s().draft.life}
                  onChange={(v) => flow.set("life", v)}
                  items={SIGN_IN_TOKEN_LIVES.map((id) => ({ id, label: text().tokens.lifetimes[id] }))}
                />
              </FieldRow>
            </FieldRowGroup>
          </div>
        </Window>
      </Match>

      <Match when={open("tokenShown")}>
        {(w) => {
          const t = () => text().tokens;
          return (
            <Window title={t().shownTitle} text={words()} closeOnBackdrop={false} onClose={flow.close} actions={[{ label: t().shownDone, labelKey: keys().confirm, primary: true, wayOut: true }]}>
              <div class="glim-signin-tile-body">
                <p class="glim-signin-tile-text">{t().shownText}</p>
                <FieldRow label={w().name}>
                  <CopyField value={w().value} text={copyText()} />
                </FieldRow>
              </div>
            </Window>
          );
        }}
      </Match>

      <Match when={open("pickService")}>
        <PickerWindow
          title={text().services.pick}
          hint={text().services.pickHint}
          items={picker().items}
          groups={picker().groups}
          text={pickerText()}
          onPick={flow.chooseService}
          onClose={flow.close}
        />
      </Match>

      <Match when={open("serviceForm")}>
        {(w) => {
          const t = () => text().services;
          const name = () => signInServiceName(text(), w().provider, s().draft.label, own.providers.entries.find((e) => e.id === w().provider)?.name);
          const editing = () => s().services?.find((x) => x.id === w().edit);
          const test = () => s().formTest;
          const field = (key: SignInTileField, label: string, hint?: string, placeholder?: string) => (
            <FieldRow label={label} hint={hint}>
              <TextField
                mono={key !== "label"}
                value={s().draft[key]}
                placeholder={placeholder}
                onInput={(e) => flow.set(key, e.currentTarget.value)}
                onPaste={key === "clientId" ? (e) => flow.pasteClient(e.clipboardData?.getData("text") ?? "") && e.preventDefault() : undefined}
                error={err(key)}
                data-signin-field={key}
              />
            </FieldRow>
          );
          return (
            <PickerWindow
              title={name()}
              items={picker().items}
              groups={picker().groups}
              text={pickerText()}
              selected={w().provider}
              onPick={flow.chooseService}
              onBack={w().edit ? flow.close : flow.pickService}
              onClose={flow.close}
              actions={[
                act(signInTestLabel(text(), test()), "test", "service-test", flow.testDraft, {
                  glyph: test()?.tone === "ok" ? <IconCheck /> : test()?.tone === "danger" ? <IconClose /> : undefined,
                  tone: test()?.busy ? undefined : test()?.tone,
                  busy: !!test()?.busy,
                  title: test()?.title,
                }),
                w().edit
                  ? act(text().save, keys().save, "service-save", flow.saveService, { primary: true })
                  : { label: t().turnOn, labelKey: keys().turnOn, primary: true, disabled: true, title: t().mustTest, attrs: { "data-signin-tile": "service-turn-on" } },
              ]}
            >
              <div class="glim-signin-tile-form" data-signin-form={w().provider}>
                <p class="glim-signin-tile-text">{fill(t().formHint, { name: name() })}</p>
                <FieldRowGroup>
                  {field("issuer", t().issuer, t().issuerHint)}
                  {field("clientId", t().clientId)}
                  <FieldRow label={t().secret} hint={w().edit ? t().secretKept : undefined}>
                    <PasswordField
                      autocomplete="off"
                      value={s().draft.secret}
                      onInput={(e) => flow.set("secret", e.currentTarget.value)}
                      text={eye()}
                      error={err("secret")}
                      data-signin-field="secret"
                    />
                  </FieldRow>
                  <FieldRow label={t().redirect} hint={t().redirectHint}>
                    <CopyField value={signInRedirectAddress(own.api, editing())} text={copyText()} />
                  </FieldRow>
                  {field("label", t().label, undefined, signInServiceLabel({ provider: w().provider }, own.providers, text()).name)}
                  <Show when={signInRoleItems(text(), s().roles)}>
                    {(items) => (
                      <FieldRow label={t().role} data-signin-field="role">
                        <Selector activation="manual" value={s().draft.role} onChange={(v) => flow.set("role", v)} items={items()} />
                      </FieldRow>
                    )}
                  </Show>
                </FieldRowGroup>
                <Accordion
                  items={[{ value: "more", title: t().more }]}
                  content={() => (
                    <FieldRowGroup>
                      {field("scopes", t().scopes)}
                      {field("nameClaim", t().nameClaim)}
                      {field("groupsClaim", t().groupsClaim)}
                    </FieldRowGroup>
                  )}
                />
                <p class="glim-signin-tile-quiet">{signInServiceQuiet(text(), s(), name())}</p>
                <Said said={s().said} />
              </div>
            </PickerWindow>
          );
        }}
      </Match>
    </Switch>
  );
}

// What the last try in a window came to, under its form rather than in its foot.
function Said(props: { said: SignInTileState["said"] }) {
  return (
    <Show when={props.said}>
      {(said) => (
        <p class={said().ok ? "glim-signin-tile-said" : "glim-signin-tile-said glim-signin-tile-said--fail"} role={said().ok ? "status" : "alert"}>
          {said().message}
        </p>
      )}
    </Show>
  );
}
