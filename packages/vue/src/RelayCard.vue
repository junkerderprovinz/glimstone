<script setup lang="ts">
import { computed, h, ref, type FunctionalComponent } from "vue";
import {
  fill,
  relayAddressField,
  relayCheck,
  relayFactGlyph,
  relayFacts,
  relayFormsFor,
  relayPlaintext,
  relayReadout,
  relayRouteSvg,
  relaySetup,
  relayState,
  type RelayCardText,
  type RelayForm,
  type RelayUsage,
} from "@glimstone/core";
import Badge from "./Badge.vue";
import Button from "./Button.vue";
import Card from "./Card.vue";
import CopyField from "./CopyField.vue";
import FieldRow from "./FieldRow.vue";
import { IconClose, IconEye, IconResetArrow } from "./glyphs";
import InfoBubble from "./InfoBubble.vue";
import Meter from "./Meter.vue";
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
    /** The app's name, for the instance route. */
    app: string;
    /** The interface language, which writes today's use. */
    lang: string;
    /** The route shown, `relayFormOf(config)` unless one was just picked. */
    form: RelayForm;
    /** The host of the project's relay, such as relay.example.org. */
    projectHost: string;
    /** The address the route asks for, as typed: the own relay on the own route, this instance from outside on the instance route. */
    address: string;
    /** Why the address was refused. */
    addressError?: string;
    connected: boolean;
    /** Whether this instance is in a group. The relay key comes from the group's words, so without one nothing is dialled. */
    grouped: boolean;
    /** Whether this instance is paired, which brings up what to check while the relay cannot be reached. */
    paired?: boolean;
    /** Today's use, when the relay reports it. A `daily` of 0 is a relay without a limit. */
    usage?: RelayUsage;
    /** Whether the others can reach this instance, which is what offers the instance route. */
    canServe?: boolean;
    /** Whether this instance serves the relay at the moment. */
    serving?: boolean;
    /** How many instances use this one as their relay at the moment. */
    serveClients?: number;
    /** A route was picked. Picking the instance route means this instance serves, and the app stores that with the address. */
    onPick: (form: RelayForm) => void;
    onRefresh?: () => void;
    /** The command that starts an own relay, such as a `docker run` line, offered to copy in the setup window of the own route. */
    ownRelay?: string;
    /** The app's own logo as a URL or data URI, drawn for both instances in the picture. Without one they are accent dots. */
    mark?: string;
    /** The card's rainbow position. */
    hueIndex?: number;
  }>(),
  { paired: false, canServe: false, serving: false, serveClients: 0 },
);
const emit = defineEmits<{ "update:address": [address: string] }>();

const badge = computed(() => relayState(props, props.text));
const check = computed(() => relayCheck(props, props.text));
const facts = computed(() => relayFacts(props, props.text));
const readout = computed(() => relayReadout(props, props.text, props.lang));
const setup = computed(() => relaySetup(props, props.text));
const seesOpen = ref(false);
const setupOpen = ref(false);
const closeAction = computed(() => [{ label: props.text.close, labelKey: "common.close", glyph: IconClose, wayOut: true }]);
// The setup steps read as a checklist, the glyph their need line carries.
const SetupGlyph: FunctionalComponent = () => h("span", { class: "glim-relay-glyph", innerHTML: relayFactGlyph("need") });
const field = computed(() => relayAddressField(props.form, props.text, props.app));
const items = computed(() => relayFormsFor(props.canServe).map((f) => ({ id: f, label: f === "instance" ? fill(props.text.instance, { app: props.app }) : props.text[f] })));
</script>

<template>
  <div data-glim="RelayCard">
    <Card :title="text.title" :hint="text.hint" :hue-index="hueIndex">
      <div class="glim-relay-body" :data-relay-form="form">
        <div class="glim-relay-head">
          <Selector inline activation="manual" :label="text.title" :model-value="form" :items="items" @update:model-value="onPick($event as RelayForm)" />
          <div v-if="readout" class="glim-relay-readout" data-relay="readout" :data-relay-readout="readout.kind">
            <Meter v-if="readout.kind === 'meter'" size="small" :value="readout.value" :label="readout.text" :value-text="readout.text" />
            <span class="glim-num">{{ readout.text }}</span>
            <InfoBubble v-if="readout.kind === 'meter' && readout.tip" :tip="readout.tip" />
          </div>
          <span class="glim-relay-state" data-relay="state">
            <Badge :tone="badge.tone" size="large">{{ badge.word }}</Badge>
          </span>
        </div>
        <div class="glim-relay-main">
          <div class="glim-relay-column">
            <ul class="glim-relay-facts">
              <li v-for="f in facts" :key="f.kind" class="glim-relay-fact" :data-relay-fact="f.kind">
                <span class="glim-relay-fact-glyph" v-html="relayFactGlyph(f.kind)" />
                <span class="glim-relay-fact-text"><template v-if="f.lead"><strong class="glim-relay-lead">{{ f.lead }}</strong>{{ " " }}</template>{{ f.text }}<InfoBubble v-if="f.tip" :tip="f.tip" /></span>
              </li>
            </ul>
            <div v-if="field" class="glim-relay-control" data-relay="address">
              <FieldRow :label="field.label">
                <TextField mono dir="ltr" :model-value="address" :placeholder="field.example" :error="addressError" @update:model-value="emit('update:address', $event)" />
              </FieldRow>
              <p v-if="form === 'own' && !addressError && relayPlaintext(address)" class="glim-relay-warning" role="status">{{ text.plaintextWarning }}</p>
            </div>
            <section v-if="check" class="glim-relay-check" data-relay="check">
              <h3 class="glim-relay-check-title">{{ check.title }}</h3>
              <p>{{ check.lead }}</p>
              <ul class="glim-relay-check-items">
                <li v-for="item in check.items" :key="item">{{ item }}</li>
              </ul>
            </section>
            <div class="glim-relay-actions">
              <Button v-if="setup" class="glim-relay-setup-open" tone="subtle" :label="text.setupTitle" label-key="relay.setupTitle" :glyph="SetupGlyph" @click="setupOpen = true" />
              <Button class="glim-relay-sees-open" tone="subtle" :label="text.seesTitle" label-key="relay.seesTitle" :glyph="IconEye" @click="seesOpen = true" />
              <Button v-if="check && onRefresh" class="glim-relay-again" :label="check.again" label-key="relay.checkAgain" :glyph="IconResetArrow" @click="onRefresh?.()" />
            </div>
          </div>
          <div class="glim-relay-pic" v-html="relayRouteSvg(form, text, app, mark)" />
        </div>
      </div>
    </Card>
    <Window v-if="seesOpen" :title="text.seesTitle" size="normal" :text="{ cancel: text.close, close: text.close }" :actions="closeAction" @close="seesOpen = false">
      <div class="glim-relay-sees" data-relay="sees">
        <p>{{ text.seesLead }}</p>
        <p><strong class="glim-relay-lead">{{ text.seesLabel }}</strong> {{ text.sees }}</p>
        <p><strong class="glim-relay-lead">{{ text.notSeesLabel }}</strong> {{ text.notSees }}</p>
      </div>
    </Window>
    <Window v-if="setupOpen && setup" :title="text.setupTitle" size="normal" :text="{ cancel: text.close, close: text.close }" :actions="closeAction" @close="setupOpen = false">
      <div class="glim-relay-setup" data-relay="setup">
        <ul class="glim-relay-facts">
          <li v-for="f in setup" :key="f.kind" class="glim-relay-fact" :data-relay-fact="f.kind">
            <span class="glim-relay-fact-glyph" v-html="relayFactGlyph(f.kind)" />
            <span class="glim-relay-fact-text"><template v-if="f.lead"><strong class="glim-relay-lead">{{ f.lead }}</strong>{{ " " }}</template>{{ f.text }}<InfoBubble v-if="f.tip" :tip="f.tip" /></span>
          </li>
        </ul>
        <div v-if="form === 'own' && ownRelay" class="glim-relay-control" data-relay="run-own">
          <p class="glim-relay-said">{{ text.runOwn }}</p>
          <CopyField :value="ownRelay" :label="text.runOwn" :text="{ copy: text.copy, copied: text.copied }" />
        </div>
      </div>
    </Window>
  </div>
</template>
