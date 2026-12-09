<script setup lang="ts">
import { computed, shallowRef } from "vue";
import {
  fill,
  relayAddressExample,
  relayCheck,
  relayFacts,
  relayPlaintext,
  relayRouteSvg,
  relayState,
  RELAY_FORMS,
  type RelayCardText,
  type RelayForm,
  type RelayUsage,
} from "@glimstone/core";
import Badge from "./Badge.vue";
import Button from "./Button.vue";
import Card from "./Card.vue";
import CopyField from "./CopyField.vue";
import FieldRow from "./FieldRow.vue";
import { IconEye, IconResetArrow } from "./glyphs";
import InfoBubble from "./InfoBubble.vue";
import Selector from "./Selector.vue";
import TextField from "./TextField.vue";
import Toggle from "./Toggle.vue";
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
    /** The address of an own relay, as typed. */
    address: string;
    /** Why the address was refused. */
    addressError?: string;
    connected: boolean;
    /** Whether this instance is in a group. The relay key comes from the group's words, so without one nothing is dialled. */
    grouped: boolean;
    /** Whether this instance is paired, which brings up what to check while the relay cannot be reached. */
    paired?: boolean;
    /** Today's use of the project relay, when it reports a daily limit. */
    usage?: RelayUsage;
    /** Whether this instance can serve the relay for its group. */
    canServe?: boolean;
    serving?: boolean;
    /** How many instances use this one as their relay at the moment. */
    serveClients?: number;
    onPick: (form: RelayForm) => void;
    onServe?: (on: boolean) => void;
    onRefresh?: () => void;
    /** The command that starts an own relay, such as a `docker run` line, offered to copy under the address while the own route is picked. */
    ownRelay?: string;
    /** The card's rainbow position. */
    hueIndex?: number;
  }>(),
  { paired: false, canServe: false, serving: false, serveClients: 0 },
);
const emit = defineEmits<{ "update:address": [address: string] }>();

const seesOpen = shallowRef(false);
const badge = computed(() => relayState(props, props.text));
const check = computed(() => relayCheck(props, props.text));
const facts = computed(() => relayFacts(props, props.text, props.lang));
const items = computed(() => RELAY_FORMS.map((f) => ({ id: f, label: f === "instance" ? fill(props.text.instance, { app: props.app }) : props.text[f] })));
</script>

<template>
  <div data-glim="RelayCard">
    <Card :title="text.title" :hint="text.hint" :hue-index="hueIndex">
      <div class="glim-relay-body" :data-relay-form="form">
        <div class="glim-relay-head">
          <Selector inline activation="manual" :label="text.title" :model-value="form" :items="items" @update:model-value="onPick($event as RelayForm)" />
          <span class="glim-relay-state" data-relay="state">
            <Badge :tone="badge.tone" size="large">{{ badge.word }}</Badge>
          </span>
        </div>
        <div class="glim-relay-main">
          <div class="glim-relay-column">
            <ul class="glim-relay-facts">
              <li v-for="f in facts" :key="f.kind" class="glim-relay-fact" :data-relay-fact="f.kind">
                <template v-if="f.lead"><strong class="glim-relay-lead">{{ f.lead }}</strong>{{ " " }}</template>{{ f.text }}<InfoBubble v-if="f.tip" :tip="f.tip" />
              </li>
            </ul>
            <div v-if="form === 'instance' && canServe" class="glim-relay-control" data-relay="serve">
              <FieldRow :label="text.serve" :hint="text.serveHint">
                <Toggle :model-value="serving" :label="text.serve" hide-label @update:model-value="onServe?.($event)" />
              </FieldRow>
              <p v-if="serving" class="glim-relay-said">{{ fill(text.serveClients, { count: serveClients }) }}</p>
            </div>
            <div v-if="form === 'own' || form === 'instance'" class="glim-relay-control" data-relay="address">
              <FieldRow :label="text.address">
                <TextField mono dir="ltr" :model-value="address" :placeholder="relayAddressExample(form, app)" :error="addressError" @update:model-value="emit('update:address', $event)" />
              </FieldRow>
              <p v-if="!addressError && relayPlaintext(address)" class="glim-relay-warning" role="status">{{ text.plaintextWarning }}</p>
            </div>
            <div v-if="form === 'own' && ownRelay" class="glim-relay-control" data-relay="run-own">
              <p class="glim-relay-said">{{ text.runOwn }}</p>
              <CopyField :value="ownRelay" :label="text.runOwn" :text="{ copy: text.copy, copied: text.copied }" />
            </div>
            <section v-if="check" class="glim-relay-check" data-relay="check">
              <h3 class="glim-relay-check-title">{{ check.title }}</h3>
              <p>{{ check.lead }}</p>
              <ul class="glim-relay-check-items">
                <li v-for="item in check.items" :key="item">{{ item }}</li>
              </ul>
              <div v-if="onRefresh" class="glim-relay-again">
                <Button :label="check.again" label-key="relay.checkAgain" :glyph="IconResetArrow" @click="onRefresh?.()" />
              </div>
            </section>
          </div>
          <div class="glim-relay-pic" v-html="relayRouteSvg(form, text, app)" />
        </div>
        <div v-if="form !== 'off'" class="glim-relay-foot">
          <Button :label="text.seesTitle" label-key="relay.seesTitle" :glyph="IconEye" data-relay="sees" @click="seesOpen = true" />
        </div>
      </div>
    </Card>
    <Window v-if="seesOpen" :title="text.seesTitle" :text="{ cancel: text.close, close: text.close }" @close="seesOpen = false">
      <ul class="glim-relay-facts">
        <li class="glim-relay-fact" data-relay-fact="sees"><strong class="glim-relay-lead">{{ text.seesLabel }}</strong> {{ text.sees }}</li>
        <li class="glim-relay-fact" data-relay-fact="hidden"><strong class="glim-relay-lead">{{ text.notSeesLabel }}</strong> {{ text.notSees }}</li>
      </ul>
    </Window>
  </div>
</template>
