<script setup lang="ts">
import { computed, h, onBeforeUnmount, ref, useId, type FunctionalComponent } from "vue";
import {
  COPIED_MS,
  componentText,
  copyText,
  leavingRef,
  relayChecks,
  relayFormsFor,
  relayGlyph,
  relayHidden,
  relayLimitLine,
  relayPlaintext,
  relayPlaintextNoticeKey,
  relayRouteSvg,
  relayRoutes,
  relaySaid,
  relaySees,
  relaySetupSteps,
  relayShown,
  relayState,
  relayWayLines,
  relayWayMark,
  relayWayTitle,
  relayWays,
  relayWindowTitle,
  RELAY_RUN_COMMAND,
  relayAddressField,
  relayViaBadges,
  watchButtonRowFit,
  type RelayCardText,
  type RelayForm,
  type RelayGlyphName,
  type RelayRoute,
  type RelayUsage,
} from "@glimstone/core";
import Badge from "./Badge.vue";
import Button from "./Button.vue";
import Card from "./Card.vue";
import { IconCheck, IconCopy } from "./glyphs";
import InfoBubble from "./InfoBubble.vue";
import { useDismissed } from "./dismissed";
import Meter from "./Meter.vue";
import Notice from "./Notice.vue";
import Selector from "./Selector.vue";
import TextField from "./TextField.vue";
import Window from "./Window.vue";

// The settings card "Relay" ("The relay card" in the design language): which
// relay carries a group of paired instances between networks. The app keeps
// the setting and passes it in, and hears back through the callbacks.
const props = withDefaults(
  defineProps<{
    /** The card's words, `relayCardText(lang)` or the app's own. */
    text: RelayCardText;
    /** The app's name, for the picture of the instance way. */
    app: string;
    /** The interface language, which writes today's traffic and names a notice's cross. */
    lang: string;
    /** The chosen way, `relayFormOf(config)` unless one was just picked. */
    form: RelayForm;
    /** The address of the own ParleyPort, as typed. */
    address: string;
    /** Why the address was refused. */
    addressError?: string;
    /** The SOCKS5 proxy the app dials its own relay through, as typed. Empty dials directly. */
    proxy?: string;
    /** Why the proxy was refused. */
    proxyError?: string;
    connected: boolean;
    /** The ways the reached members take, each named by a badge beside the state. Empty while nobody is reached. */
    routes?: readonly RelayRoute[];
    /** Whether this instance is in a group. The relay key comes from the group's words, so without one nothing is dialled. */
    grouped?: boolean;
    /** A check runs right now, started by onRefresh or by the app itself. */
    checking?: boolean;
    /** What went through the relay today, both directions, with the daily limit where there is one. Without it ParleyPort shows no limit line. */
    usage?: RelayUsage;
    /** Whether the others can reach this instance, which is what offers the instance way. */
    canServe?: boolean;
    /** This instance's address from outside, as typed. Empty keeps the group on the relay it was on. */
    serveAddress?: string;
    /** Why that address was refused. */
    serveAddressError?: string;
    /** The instance of the group whose relay this one calls over, by name. The card then speaks of that one instead of ParleyPort, and leaves ParleyPort's limit out. */
    follows?: string;
    /** A way was picked. Picking the instance way means this instance serves. */
    onPick: (form: RelayForm) => void;
    /** Offers the address field on the instance way. Without a listener the app knows the address itself. */
    "onUpdate:serveAddress"?: (address: string) => void;
    /** Offers the proxy field on the self-hosted way. Without a listener the card asks for no proxy. */
    "onUpdate:proxy"?: (proxy: string) => void;
    /** Check the relay again. Without it the card has no such button. */
    onRefresh?: () => void;
    /** The command that starts ParleyPort, offered to copy in the window of the own way. Without one it is `RELAY_RUN_COMMAND`. */
    ownRelay?: string;
    /** The app's own logo as a URL or data URI, drawn for both instances in the picture. Without one they are accent dots. */
    mark?: string;
    /** The card's rainbow position. */
    hueIndex?: number;
  }>(),
  { proxy: "", routes: () => [], grouped: true, checking: false, canServe: false, serveAddress: "" },
);
const emit = defineEmits<{ "update:address": [address: string] }>();

const served = computed(() => props["onUpdate:serveAddress"] && props.serveAddress);
const shown = computed(() => relayShown(props.form, props.text, props.follows, served.value));
const markForm = computed(() => (shown.value.followed ? "instance" : props.form));
const state = computed(() => relayState({ ...props, form: shown.value.form }, props.text));
const said = computed(() => relaySaid(shown.value.form, state.value.status, props.address, shown.value.text));
const counter = computed(() => relayLimitLine(shown.value.followed ? "instance" : shown.value.form, props.routes, props.usage, props.text, props.lang));
const ways = computed(() => relayWays(props.text, props.app, relayFormsFor(props.canServe)).map((w) => ({ id: w.form, label: w.label, glyph: glyph(w.form) })));
const command = computed(() => props.ownRelay ?? RELAY_RUN_COMMAND);
const field = useId();
const proxyField = useId();
const asked = computed(() => relayAddressField(props.form, { ...props, serveAddress: served.value }, props.text, props.app));
const plaintextHidden = useDismissed(() => relayPlaintextNoticeKey(asked.value?.value ?? ""));
const noticeText = computed(() => componentText(props.lang).notice);
const open = ref(false);
function typed(address: string) {
  if (props.form === "own") emit("update:address", address);
  else props["onUpdate:serveAddress"]?.(address);
}
const close = computed(() => [{ label: props.text.close, labelKey: "common.close", glyph: IconCheck, primary: true, wayOut: true }]);

const copied = ref(false);
let timer: ReturnType<typeof setTimeout> | undefined;
onBeforeUnmount(() => clearTimeout(timer));
async function copy() {
  if (!(await copyText(command.value))) return;
  copied.value = true;
  clearTimeout(timer);
  timer = setTimeout(() => (copied.value = false), COPIED_MS);
}

function glyph(name: RelayGlyphName, px?: number, cls = "glim-relay-glyph"): FunctionalComponent {
  return () => h("span", { class: cls, innerHTML: relayGlyph(name, px) });
}
const CheckGlyph = glyph("check");
const InfoGlyph = glyph("info");
const fitRow = leavingRef(watchButtonRowFit);
</script>

<template>
  <div data-glim="RelayCard">
    <Card :title="text.title" :hue-index="hueIndex">
      <div class="glim-relay-body" :data-relay-form="form" :data-relay-status="state.status">
        <div class="glim-relay-layout">
          <div class="glim-relay-pic" data-relay="picture">
            <span class="glim-relay-badges">
              <span v-for="via in relayViaBadges(routes, text)" :key="via.route" class="glim-relay-via" data-relay="via" :data-route="via.route">
                <Badge :tone="via.tone" size="large">{{ via.word }}</Badge>
              </span>
              <span class="glim-relay-state" data-relay="state">
                <Badge :tone="state.tone" size="large">{{ state.word }}</Badge>
              </span>
            </span>
            <span class="glim-relay-art" v-html="relayRouteSvg(shown.form, shown.text, app, mark, shown.followed)" />
            <p v-if="said" class="glim-relay-said" data-relay="said" role="status">{{ said }}</p>
          </div>
          <div class="glim-relay-side">
            <Selector class="glim-relay-ways" activation="manual" equal-width button-height :label="text.title" :model-value="form" :items="ways" @update:model-value="onPick($event as RelayForm)" />
            <div class="glim-relay-way" data-relay="way">
              <p v-for="line in relayWayLines(shown.way.form, shown.way.text)" :key="line">{{ line }}</p>
            </div>
            <div v-if="counter.text" class="glim-relay-count" data-relay="count">
              <Meter v-if="counter.value !== undefined" size="small" :value="counter.value" :label="counter.text" :value-text="counter.text" />
              <span class="glim-num">{{ counter.text }}</span>
            </div>
            <div v-if="asked" :key="form" class="glim-relay-control" data-relay="address">
              <label :for="field">{{ asked.label }}</label>
              <TextField :id="field" mono dir="ltr" spellcheck="false" autocomplete="off" :model-value="asked.value" :placeholder="asked.example" :error="asked.note" @update:model-value="typed" />
              <Notice v-if="!asked.note && relayPlaintext(asked.value) && !plaintextHidden" tone="warn" :text="noticeText" @dismiss="plaintextHidden = true">{{ text.plaintextWarning }}</Notice>
            </div>
            <div v-if="form === 'own' && props['onUpdate:proxy']" class="glim-relay-control" data-relay="proxy">
              <span class="glim-relay-label">
                <label :for="proxyField">{{ text.proxy }}</label>
                <InfoBubble :tip="text.proxyHint" />
              </span>
              <TextField
                :id="proxyField"
                mono
                dir="ltr"
                spellcheck="false"
                autocomplete="off"
                :model-value="proxy"
                :placeholder="text.proxyExample"
                :error="proxyError"
                @update:model-value="props['onUpdate:proxy']?.($event)"
              />
            </div>
            <div :ref="fitRow" class="glim-relay-foot">
              <Button v-if="onRefresh" tone="subtle" :label="text.checkAgain" label-key="relay.checkAgain" :glyph="CheckGlyph" :busy="checking" @click="onRefresh?.()" />
              <Button tone="subtle" :label="text.more" label-key="relay.more" :glyph="InfoGlyph" @click="open = true" />
            </div>
          </div>
        </div>
      </div>
    </Card>
    <Window v-if="open" class="glim-relay-window" :title="relayWindowTitle(shown.way.form, shown.way.text)" :text="{ cancel: text.close, close: text.close }" :actions="close" @close="open = false">
      <section class="glim-relay-way" data-relay="way">
        <h4 class="glim-relay-way-head">
          <span :class="['glim-relay-way-mark', markForm === 'instance' && !mark && 'glim-relay-way-mark--glyph']" v-html="relayWayMark(markForm, mark)" />
          {{ relayWayTitle(shown.way.form, shown.way.text) }}
        </h4>
        <p v-for="line in relayWayLines(shown.way.form, shown.way.text)" :key="line">{{ line }}</p>
      </section>
      <div class="glim-relay-groups">
        <section class="glim-relay-group" data-relay-group="info">
          <h3 class="glim-relay-group-head">{{ text.groupInfo }}</h3>
          <section class="glim-relay-routes" data-relay="routes">
            <p>{{ text.routesLead }}</p>
            <ol class="glim-relay-steps">
              <li v-for="(route, i) in relayRoutes(shown.way.form, shown.way.text)" :key="route">
                <span class="glim-relay-step-num">{{ i + 1 }}</span>
                <div class="glim-relay-step"><p>{{ route }}</p></div>
              </li>
            </ol>
          </section>
          <section class="glim-relay-e2e" data-relay="e2e">
            <h4 class="glim-relay-box-head"><span class="glim-relay-dot glim-relay-dot--ok" v-html="relayGlyph('lock', 14)" />{{ text.e2eTitle }}</h4>
            <p>{{ text.e2e }}</p>
          </section>
          <div class="glim-relay-box glim-relay-pair">
            <section class="glim-relay-seen" data-relay="sees">
              <h4 class="glim-relay-box-head"><span class="glim-relay-glyph" v-html="relayGlyph('eye', 18)" />{{ text.seesTitle }}</h4>
              <p>{{ text.seesLead }}</p>
              <ul class="glim-relay-list">
                <li v-for="item in relaySees(text)" :key="item"><span class="glim-relay-dot" v-html="relayGlyph('eye', 14)" />{{ item }}</li>
              </ul>
            </section>
            <section class="glim-relay-seen" data-relay="hidden">
              <h4 class="glim-relay-box-head"><span class="glim-relay-glyph" v-html="relayGlyph('eyeOff', 18)" />{{ text.notSeesTitle }}</h4>
              <ul class="glim-relay-list">
                <li v-for="item in relayHidden(text)" :key="item"><span class="glim-relay-dot glim-relay-dot--ok" v-html="relayGlyph('lock', 14)" />{{ item }}</li>
              </ul>
            </section>
          </div>
        </section>
        <section class="glim-relay-group" data-relay-group="setup">
          <h3 class="glim-relay-group-head">{{ text.groupSetup }}</h3>
          <section class="glim-relay-box" data-relay="setup">
            <h4 class="glim-relay-box-head"><span class="glim-relay-glyph" v-html="relayGlyph('settings', 18)" />{{ text.setupTitle }}</h4>
            <ol class="glim-relay-steps">
              <li v-for="(step, i) in relaySetupSteps(shown.way.form, shown.way.text)" :key="step.text">
                <span class="glim-relay-step-num">{{ i + 1 }}</span>
                <div class="glim-relay-step">
                  <p>{{ step.text }}</p>
                  <span v-if="step.command" class="glim-copy glim-relay-copy" data-relay="command">
                    <TextField mono readonly dir="ltr" :model-value="command" :label="text.commandLabel" />
                    <Button tone="subtle" :label="copied ? text.copied : text.copy" :label-key="copied ? 'copied' : 'copy'" :glyph="copied ? IconCheck : IconCopy" @click="copy" />
                  </span>
                </div>
              </li>
            </ol>
          </section>
          <section class="glim-relay-box" data-relay="check">
            <h4 class="glim-relay-box-head"><span class="glim-relay-glyph" v-html="relayGlyph('check', 18)" />{{ text.checkTitle }}</h4>
            <p>{{ text.checkLead }}</p>
            <ul class="glim-relay-list">
              <li v-for="item in relayChecks(shown.way.form, shown.way.text)" :key="item"><span class="glim-relay-dot" v-html="relayGlyph('tick', 14)" />{{ item }}</li>
            </ul>
          </section>
        </section>
      </div>
    </Window>
  </div>
</template>
