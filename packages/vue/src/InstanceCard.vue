<script setup lang="ts">
import { computed } from "vue";
import { brandTileVars, hueVars, INSTANCE_CARD_TEXT, instanceEyebrow, leavingRef, logoMask, pressesCard, watchButtonRowFit, type InstanceCardText } from "@glimstone/core";
import Button from "./Button.vue";

// One instance as a card on an app's Instances page, or one app of the
// fortress with a row for each place it runs ("The fortress" in the design
// language). The slot `logo` takes the place of the `logo` address, `badges`
// stands after the name, the default slot is the body under the head, and the
// foot holds the note, the `actions` slot and Open.
const props = withDefaults(
  defineProps<{
    /** The address of the app's logo, on every card of the app. Its shape stands in the ink of the tile, as a drawing in the slot does. */
    logo?: string;
    /** The device's name for an instance of this app, the app's name for another app. */
    name: string;
    /** The kind of instance, such as "Container". */
    eyebrow?: string;
    /** The system it runs on, such as "Unraid", after the kind. Left out when unknown. */
    system?: string;
    /** One quiet line of facts, joined with a dot. Empty ones are left out. */
    facts?: (string | undefined)[];
    /** A line that says what went wrong, up to three rows of it, such as why the instance does not answer. */
    problem?: string;
    /** A few numbers under the facts, each with its small label. */
    figures?: { value: string; label: string }[];
    /** The one line that matters most, at the start of the foot, such as the next run. */
    note?: string;
    /** Shows Open at the end of the foot, which leads to the instance's details. */
    onOpen?: () => void;
    /** The word on Open, in the app's language; componentText(lang).instanceCard. */
    text?: InstanceCardText;
    /** Marks the card while its place elsewhere is pointed at, such as its node in a drawing of the network. */
    lit?: boolean;
    /** Opens the instance from anywhere on the card, as on a phone. Open stays the button a keyboard reaches. */
    opensWhole?: boolean;
    /** The card's position in the rainbow, counted over the cards on the page. */
    hueIndex?: number;
    /** The colour of the logo of an app that is not one of the house's. Its tile takes it, with its logo in the ink that reads on it. */
    brand?: string;
  }>(),
  { text: () => INSTANCE_CARD_TEXT },
);

const shown = computed(() => (props.facts ?? []).filter(Boolean).join(" · "));
const brow = computed(() => instanceEyebrow(props.eyebrow, props.system));
function press(e: MouseEvent) {
  if (props.opensWhole && pressesCard(e.target)) props.onOpen?.();
}
const style = computed(() => ({ ...(props.hueIndex !== undefined && hueVars(props.hueIndex)), ...(props.brand && brandTileVars(props.brand)) }));
const fitRow = leavingRef(watchButtonRowFit);
</script>

<template>
  <div data-glim="InstanceCard" :data-glim-title="name" :data-lit="lit ? '' : undefined" :data-opens="opensWhole && onOpen ? '' : undefined" :class="['glim-card glim-instance', hueIndex !== undefined && 'glim-hue']" :style="style" @click="press">
    <div class="glim-instance-top">
      <span v-if="$slots.logo" class="glim-instance-mark" aria-hidden="true"><slot name="logo" /></span>
      <span v-else-if="logo" class="glim-instance-mark" aria-hidden="true"><span class="glim-instance-logo" :style="{ maskImage: logoMask(logo) }" /></span>
      <div class="glim-instance-main">
        <div class="glim-instance-name">
          <h3 class="glim-instance-title">{{ name }}</h3>
          <span v-if="$slots.badges" class="glim-instance-badges"><slot name="badges" /></span>
        </div>
        <span v-if="brow" class="glim-eyebrow">{{ brow }}</span>
        <p v-if="shown" class="glim-instance-facts glim-num">{{ shown }}</p>
        <p v-if="problem" class="glim-instance-problem">{{ problem }}</p>
        <dl v-if="figures?.length" class="glim-instance-figures">
          <div v-for="f in figures" :key="f.label">
            <dt>{{ f.label }}</dt>
            <dd class="glim-num"><bdi>{{ f.value }}</bdi></dd>
          </div>
        </dl>
        <div v-if="!$slots.default && (note || $slots.actions || onOpen)" :ref="fitRow" class="glim-instance-acts">
          <p v-if="note" class="glim-instance-note">{{ note }}</p>
          <slot name="actions" />
          <Button v-if="onOpen" :label="text.open" label-key="open" @click="onOpen" />
        </div>
      </div>
    </div>
    <div v-if="$slots.default" class="glim-instance-body"><slot /></div>
    <div v-if="$slots.default && (note || $slots.actions || onOpen)" :ref="fitRow" class="glim-instance-acts">
      <p v-if="note" class="glim-instance-note">{{ note }}</p>
      <slot name="actions" />
      <Button v-if="onOpen" :label="text.open" label-key="open" @click="onOpen" />
    </div>
  </div>
</template>
