<script setup lang="ts">
import { computed, onBeforeUnmount, shallowRef, useSlots, watch, type Component } from "vue";
import {
  accountFacts,
  componentText,
  createSignInTileFlow,
  fill,
  leavingRef,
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
  type Catalog,
  type SignInApi,
  type SignInTileCard,
  type SignInTileField,
  type SignInTileLabelKeys,
  type SignInTileRemoval,
  type SignInTileText,
  type SignInWaitingCard,
  type ToastSeverity,
} from "@glimstone/core";
import Badge from "./Badge.vue";
import Button from "./Button.vue";
import Card from "./Card.vue";
import { useConfirm } from "./confirm";
import EmptyState from "./EmptyState.vue";
import FieldRow from "./FieldRow.vue";
import FieldRowGroup from "./FieldRowGroup.vue";
import ConnectionRow from "./ConnectionRow.vue";
import { glyphFor, IconCancel } from "./glyphs";
import PasswordField from "./PasswordField.vue";
import SignInTileWindow from "./SignInTileWindow.vue";
import Toggle from "./Toggle.vue";
import type { ConnectionAction } from "./windowParts";

// The settings tile "Sign-in" ("The sign-in tile" in the design language):
// one card with the password, two-factor, the passkeys and the switches for the
// question before sensitive changes and the sign-in itself, with the app's own
// rows after them, then a card each for the sessions, API tokens, sign-in
// services and accounts.
// The flow lives in the core and talks to the kit through the client, so the
// tile reads what it shows itself; the app hands in the client and its words.
// The default slot holds rows of the app's own at the end of the sign-in card,
// such as the address people reach it at. The slot `below-sign-in` holds a card
// of the app's own right under it, such as its encryption, and the cards after
// it move one hue on.
const props = withDefaults(
  defineProps<{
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
    /** The rainbow position the first card takes. */
    hueStart?: number;
    labelKeys?: Partial<SignInTileLabelKeys>;
  }>(),
  { cards: () => SIGN_IN_TILE_CARDS, scopes: () => ["read", "all"], hueStart: 0 },
);

const flow = createSignInTileFlow(() => props);
const s = shallowRef(flow.state());
const unsubscribe = flow.subscribe(() => (s.value = flow.state()));
const stop = flow.start();
onBeforeUnmount(() => {
  unsubscribe();
  stop();
});
watch(
  () => props.arrived,
  (code) => {
    if (code) flow.arrive(code);
  },
  { immediate: true },
);
watch(
  () => s.value.refusal?.count,
  (_, __, onCleanup) => onCleanup(showTileRefusal(s.value.refusal)),
  { flush: "post" },
);

const keys = computed<SignInTileLabelKeys>(() => ({ ...SIGN_IN_TILE_KEYS, ...props.labelKeys }));
const when = computed(() => props.time ?? signInWhen(props.lang));
const eye = computed(() => ({ show: props.text.show, hide: props.text.hide, confirm: props.text.confirmPassword, again: props.text.again, mismatch: props.text.mismatch }));
const err = (field: SignInTileField) => (s.value.invalid?.field === field ? s.value.invalid.message : undefined);
const shown = computed(() => signInTileCards(s.value, props.cards, props.app));
const waysIn = computed(() => shown.value.filter((c) => SIGN_IN_TILE_ROWS.includes(c)));
const lists = computed(() => shown.value.filter((c) => !SIGN_IN_TILE_ROWS.includes(c)));
const slots = useSlots();
const listHue = computed(() => props.hueStart + (waysIn.value.length > 0 ? 1 : 0) + (slots["below-sign-in"] ? 1 : 0));
// A card that waits for a password draws the empty state its list would, with its picture of the card waiting.
const notice = (card: SignInWaitingCard) => signInCardNotice(props.text, s.value, card);
const waiting = (card: SignInWaitingCard) => signInCardWaiting(props.text, s.value, card);
const switchText = computed(() => componentText(props.lang).signInSwitch);
const elsewhere = computed(() => signInPasswordElsewhere(props.text, s.value));
const had = computed(() => !!s.value.me?.password);
const asks = computed(() => waysIn.value.includes("askPassword") || signInPasswordAsks(s.value, props.cards));
const glyph = (key: string) => glyphFor(key) as Component;
// The words of a row's own buttons: a service's test, edit and remove, and a passkey's rename in place of edit.
const rowText = (edit = props.text.services.edit) => ({ test: props.text.services.test, edit, remove: props.text.remove });

const passwordActions = computed<ConnectionAction[]>(() => {
  if (s.value.editing) return [];
  const t = props.text.password;
  const edit = { id: "edit-password", label: had.value ? t.change : t.add, labelKey: had.value ? keys.value.change : keys.value.setPassword, onClick: flow.editPassword };
  return had.value ? [{ id: "ask-remove-password", label: t.remove, labelKey: keys.value.removePassword, onClick: flow.askRemovePassword }, edit] : [edit];
});
const twoFactor = computed(() => {
  const t = props.text.twoFactor;
  const why = notice("twoFactor")?.title;
  const on = !!s.value.me?.twoFactor;
  const actions: ConnectionAction[] = on
    ? [
        { id: "two-factor-codes", label: t.newCodes, labelKey: keys.value.newCodes, busy: s.value.busy === "two-factor-codes", onClick: () => void flow.newCodes() },
        { id: "ask-two-factor-off", label: t.turnOff, labelKey: keys.value.turnOff, onClick: flow.askTwoFactorOff },
      ]
    : [{ id: "two-factor-set-up", label: t.setUp, labelKey: keys.value.setUp, busy: s.value.busy === "two-factor-set-up", disabled: !!why, onClick: () => void flow.setUpTwoFactor() }];
  return { on, actions, status: why ?? (on ? `${t.codesLeft}: ${plural(props.lang, t.codesLeftValue, s.value.me?.recoveryLeft ?? 0)}` : t.hint) };
});
const noPasskeys = computed(() => notice("passkeys")?.title ?? (s.value.passkeysHere ? undefined : props.text.passkeys.unavailable));

const { confirm, ConfirmHost } = useConfirm({ title: props.text.confirm, cancel: props.text.cancel, confirm: props.text.confirm });
function ask(what: SignInTileRemoval, id: string, name: string) {
  const q = removalQuestion(props.text, what, name);
  void confirm(q.message, { confirmLabel: q.confirm, confirmLabelKey: keys.value.remove }).then((yes) => {
    if (yes) void flow.remove(what, id);
  });
}

const fitPasswordRow = leavingRef(watchButtonRowFit);
</script>

<template>
  <div data-glim="SignInTile" class="glim-signin-tile">
    <Card v-if="waysIn.length > 0" :title="switchText.title" :hue-index="hueStart" data-signin-card="signIn">
      <div class="glim-signin-tile-body">
        <div v-if="waysIn.some((c) => c !== 'askPassword' && c !== 'signIn')" class="glim-signin-tile-rows">
          <template v-if="waysIn.includes('password')">
            <p v-if="elsewhere" class="glim-signin-tile-text">{{ elsewhere }}</p>
            <template v-else>
              <ConnectionRow
                :name="text.password.title"
                :mark="glyph(keys.setPassword)"
                :status="s.me?.via === 'open' ? text.password.openHint : fill(text.password.hint, { min: s.offer?.minPassword ?? 12 })"
                :text="rowText()"
                data-signin-row="password"
                :class="{ 'glim-connection--idle': !had }"
                :actions="passwordActions"
              />
              <FieldRowGroup v-if="s.editing">
                <FieldRow v-if="had" :label="text.password.current">
                  <PasswordField autocomplete="current-password" :model-value="s.draft.current" :text="eye" :error="err('current')" @update:model-value="flow.set('current', $event)" />
                </FieldRow>
                <FieldRow :label="text.password.next">
                  <PasswordField
                    confirm
                    :model-value="s.draft.next"
                    :text="eye"
                    :error="err('next')"
                    :note="signInShortHint(text.password.shortHint, s.draft.next, s.offer?.minPassword ?? 12)"
                    @update:model-value="flow.set('next', $event)"
                    @confirmed-change="flow.setConfirmed"
                  />
                </FieldRow>
                <div :ref="fitPasswordRow" class="glim-signin-tile-foot">
                  <Button :label="text.cancel" label-key="common.cancel" :glyph="IconCancel" @click="flow.cancelPassword()" />
                  <Button
                    :label="text.password.save"
                    :label-key="keys.savePassword"
                    tone="accent"
                    :busy="s.busy === 'save-password'"
                    :disabled="!s.confirmed || (had && s.draft.current === '')"
                    data-signin-tile="save-password"
                    @click="flow.savePassword()"
                  />
                </div>
              </FieldRowGroup>
            </template>
          </template>
          <ConnectionRow
            v-if="waysIn.includes('twoFactor')"
            :name="text.twoFactor.title"
            :mark="glyph(keys.setUp)"
            :status="twoFactor.status"
            :text="rowText()"
            data-signin-row="twoFactor"
            :class="{ 'glim-connection--idle': !twoFactor.on }"
            :actions="twoFactor.actions"
          >
            <template v-if="twoFactor.on" #badges>
              <Badge size="small" tone="ok">{{ text.twoFactor.on }}</Badge>
            </template>
          </ConnectionRow>
          <template v-if="waysIn.includes('passkeys')">
            <ConnectionRow
              :name="text.passkeys.title"
              :mark="glyph(keys.passkey)"
              :status="noPasskeys ?? text.passkeys.hint"
              :text="rowText()"
              data-signin-row="passkeys"
              :class="{ 'glim-connection--idle': s.passkeys.length === 0 }"
              :actions="[{ id: 'passkey-ask-add', label: text.passkeys.add, labelKey: keys.add, disabled: !!noPasskeys, onClick: () => flow.askAddPasskey() }]"
            />
            <div v-if="s.passkeys.length > 0" class="glim-signin-tile-rows glim-signin-tile-rows--under">
              <ConnectionRow
                v-for="p in s.passkeys"
                :key="p.id"
                :name="p.name"
                :mark="glyph(keys.passkey)"
                :status="passkeyFacts(text, p, when).added"
                :text="rowText(text.passkeys.rename)"
                :label-keys="{ edit: keys.rename, remove: keys.remove }"
                :on-edit="() => flow.askRenamePasskey(p.id)"
                :on-remove="() => ask('passkey', p.id, p.name)"
              >
                <p class="glim-connection-status">{{ passkeyFacts(text, p, when).more }}</p>
              </ConnectionRow>
            </div>
          </template>
        </div>
        <FieldRowGroup v-if="asks || waysIn.includes('signIn') || $slots.default">
          <FieldRow v-if="asks" :label="text.askPassword.label" :hint="text.askPassword.when" data-signin-row="askPassword">
            <Toggle :model-value="!!s.settings?.askPassword" :refused="notice('askPassword')?.title" data-signin-tile="ask-password" @update:model-value="flow.setAskPassword($event)" />
          </FieldRow>
          <template v-if="waysIn.includes('signIn')">
            <FieldRow :label="switchText.label" :hint="withApp(switchText.hint, app!)" data-signin-row="signIn">
              <Toggle :model-value="!!s.settings?.signIn" data-signin-tile="sign-in" @update:model-value="flow.setSignIn($event)" />
            </FieldRow>
            <p v-if="!s.settings?.signIn" class="glim-signin-tile-text">{{ withApp(switchText.off, app!) }}</p>
          </template>
          <slot />
        </FieldRowGroup>
      </div>
    </Card>
    <slot name="below-sign-in" />

    <template v-for="(c, i) in lists" :key="c">
      <Card v-if="c === 'sessions'" :title="text.sessions.title" :hint="text.sessions.hint" :hue-index="listHue + i" data-signin-card="sessions">
        <div v-if="waiting('sessions')" class="glim-signin-tile-body">
          <EmptyState nested :art="signInCardArt('sessions', s)" :title="notice('sessions')!.title" />
          <div class="glim-signin-tile-foot glim-empty-foot">
            <Button :label="waiting('sessions')!.label" :label-key="keys[waiting('sessions')!.key]" disabled :title="notice('sessions')!.title" />
          </div>
        </div>
        <EmptyState v-else-if="notice('sessions')" nested :art="signInCardArt('sessions', s)" :title="notice('sessions')!.title" />
        <div v-else class="glim-signin-tile-body">
          <div class="glim-signin-tile-rows">
            <ConnectionRow
              v-for="x in s.sessions"
              :key="x.id"
              :name="signInDevice(x.agent, text.sessions).name"
              :mark="glyph(signInDevice(x.agent, text.sessions).phone ? keys.phone : keys.laptop)"
              :status="sessionFacts(text, x, s.serviceLabels, when).join(' · ')"
              :text="rowText()"
              :actions="x.current ? [] : [{ id: 'end', label: text.sessions.end, labelKey: keys.end, busy: s.busy === `session-end-${x.id}`, onClick: () => void flow.endSession(x.id) }]"
            >
              <template v-if="x.current" #badges>
                <Badge size="small" tone="active">{{ text.sessions.current }}</Badge>
              </template>
            </ConnectionRow>
          </div>
          <div v-if="s.sessions.some((x) => !x.current)" class="glim-signin-tile-foot glim-empty-foot">
            <Button
              :label="text.sessions.endOthers"
              :label-key="keys.endOthers"
              :busy="s.busy === 'sessions-end-others'"
              data-signin-tile="sessions-end-others"
              @click="flow.endOtherSessions()"
            />
          </div>
        </div>
      </Card>

      <Card v-else-if="c === 'tokens'" :title="text.tokens.title" :hint="text.tokens.hint" :hue-index="listHue + i" data-signin-card="tokens">
        <EmptyState v-if="notice('tokens')" nested :art="signInCardArt('tokens', s)" :title="notice('tokens')!.title" />
        <div v-else class="glim-signin-tile-body">
          <div v-if="s.tokens.length > 0" class="glim-signin-tile-rows">
            <ConnectionRow
              v-for="k in s.tokens"
              :key="k.id"
              :name="k.name"
              :mark="glyph(keys.token)"
              :status="tokenFacts(text, k, when).join(' · ')"
              :text="rowText()"
              :actions="[{ id: 'revoke', label: text.tokens.revoke, labelKey: keys.revoke, onClick: () => ask('token', k.id, k.name) }]"
            >
              <template v-if="k.scopes.length > 0" #badges>
                <Badge v-for="scope in k.scopes" :key="scope" size="small">{{ text.tokens.scopes[scope] ?? scope }}</Badge>
              </template>
            </ConnectionRow>
          </div>
          <EmptyState v-else nested :art="signInCardArt('tokens', s)" :title="text.tokens.none" />
          <div class="glim-signin-tile-foot glim-empty-foot">
            <Button :label="text.tokens.create" :label-key="keys.createToken" data-signin-tile="token-ask" @click="flow.askToken()" />
          </div>
        </div>
      </Card>

      <Card v-else-if="c === 'services'" :title="text.services.title" :hint="text.services.hint" :hue-index="listHue + i" data-signin-card="services">
        <EmptyState v-if="notice('services')" nested :art="signInCardArt('services', s)" :title="notice('services')!.title" />
        <div v-else class="glim-signin-tile-body">
          <div v-if="(s.services?.length ?? 0) > 0" class="glim-signin-tile-rows">
            <ConnectionRow
              v-for="x in s.services ?? []"
              :key="x.id"
              :name="signInServiceLabel(x, providers, text).name"
              :mark="signInServiceLabel(x, providers, text).mark ?? glyph(keys.service)"
              :status="signInServiceStatus(text, x, when)"
              :data-signin-service="x.provider"
              :text="rowText()"
              :label-keys="{ test: keys.test, edit: keys.edit, remove: keys.remove }"
              :actions="signInServiceActions(text, x, s, keys.turnOn, (id) => void flow.confirmService(id))"
              :test="s.rowTests[x.id]"
              :on-test="x.fromConfig ? undefined : () => void flow.testService(x.id)"
              :on-edit="x.fromConfig ? undefined : () => flow.editService(x.id)"
              :on-remove="x.fromConfig ? undefined : () => ask('service', x.id, signInServiceLabel(x, providers, text).name)"
            >
              <template v-if="signInServiceBadge(text, x)" #badges>
                <Badge size="small" :tone="signInServiceBadge(text, x)!.tone">{{ signInServiceBadge(text, x)!.label }}</Badge>
              </template>
              <template v-if="!x.fromConfig" #control>
                <Toggle
                  :model-value="x.on"
                  :label="text.services.show"
                  hide-label
                  :refused="!x.tested || x.paused ? text.services.mustTest : undefined"
                  :data-signin-tile="`service-on-${x.id}`"
                  @update:model-value="flow.setServiceOn(x.id, $event)"
                />
              </template>
            </ConnectionRow>
          </div>
          <EmptyState v-else nested :art="signInCardArt('services', s)" :title="text.services.none" />
          <div class="glim-signin-tile-foot glim-empty-foot">
            <Button :label="text.services.add" :label-key="keys.addService" data-signin-tile="service-pick" @click="flow.pickService()" />
          </div>
        </div>
      </Card>

      <Card v-else :title="text.accounts.title" :hint="text.accounts.hint" :hue-index="listHue + i" data-signin-card="accounts">
        <EmptyState v-if="notice('accounts')" nested :art="signInCardArt('accounts', s)" :title="notice('accounts')!.title" />
        <div v-else class="glim-signin-tile-rows">
          <ConnectionRow
            v-for="a in s.accounts ?? []"
            :key="a.id"
            :name="a.name"
            :mark="glyph(keys.account)"
            :status="accountFacts(text, a, s.serviceLabels, when).join(' · ')"
            :text="rowText()"
            :label-keys="{ remove: keys.remove }"
            :actions="
              a.owner || a.id === s.me?.account
                ? []
                : [
                    {
                      id: 'block',
                      label: a.blocked ? text.accounts.unblock : text.accounts.block,
                      labelKey: a.blocked ? keys.unblock : keys.block,
                      busy: s.busy === `account-block-${a.id}`,
                      onClick: () => void flow.block(a.id, !a.blocked),
                    },
                  ]
            "
            :on-remove="a.owner || a.id === s.me?.account ? undefined : () => ask('account', a.id, a.name)"
          >
            <template v-if="a.owner || a.blocked" #badges>
              <Badge v-if="a.owner" size="small">{{ text.accounts.owner }}</Badge>
              <Badge v-if="a.blocked" size="small" tone="warn">{{ text.accounts.blocked }}</Badge>
            </template>
          </ConnectionRow>
        </div>
      </Card>
    </template>
    <SignInTileWindow :state="s" :flow="flow" :api="api" :text="text" :lang="lang" :scopes="scopes" :providers="providers" :keys="keys" />
    <ConfirmHost />
  </div>
</template>
