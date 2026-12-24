<script setup lang="ts">
import { computed, onBeforeUnmount, shallowRef } from "vue";
import { createFortressFlow, leavingRef, watchButtonRowFit, type ChangeAnswer, type FortressLabelKeys, type FortressText, type PhraseAnswer } from "@glimstone/core";
import Button from "./Button.vue";
import FieldRow from "./FieldRow.vue";
import FortressWindow from "./FortressWindow.vue";

// The row with Show phrase and Change, each behind its window. An app puts it
// on the card where its phrase lives, so the fortress card keeps leaving.
const props = defineProps<{
  text: FortressText;
  lang: string;
  app: { id: string; name: string };
  /** `password` is set where `phrasePassword` asks for it first. Without it there is no Show phrase. */
  onShowPhrase?: (password?: string) => Promise<PhraseAnswer>;
  /** Asks for the app's password before the phrase shows. */
  phrasePassword?: boolean;
  /** What the QR code beside the words carries, the words alone without it. */
  phraseQr?: (words: string[]) => string;
  /** Without it there is no way to change the phrase here, for an app that cannot keep a new one. */
  onChangePhrase?: () => Promise<ChangeAnswer>;
  /** The devices that move to the new phrase. */
  pairedWith?: string[];
  labelKeys?: Partial<FortressLabelKeys>;
}>();

const flow = createFortressFlow(() => ({ ...props, failed: props.text.failed }));
const s = shallowRef(flow.state());
const stop = flow.subscribe(() => (s.value = flow.state()));
onBeforeUnmount(stop);
const fitRow = leavingRef(watchButtonRowFit);

const keys = computed(() => ({
  join: "fortressJoin",
  leave: "fortressLeave",
  showPhrase: "fortressShowPhrase",
  changePhrase: "fortressChangePhrase",
  remove: "delete",
  later: "fortressLater",
  unlock: "unlock",
  copy: "copy",
  ...props.labelKeys,
}));
</script>

<template>
  <template v-if="onShowPhrase || onChangePhrase">
    <FieldRow data-glim="FortressPhraseRow" :label="text.phraseTitle" :hint="onChangePhrase ? text.changePhraseAbout : undefined">
      <div :ref="fitRow" class="glim-button-row">
        <Button
          v-if="onShowPhrase"
          :label="text.showPhrase"
          :label-key="keys.showPhrase"
          :busy="s.busy === 'show'"
          data-fortress="show"
          @click="flow.openPhrase()"
        />
        <Button v-if="onChangePhrase" :label="text.change" :label-key="keys.changePhrase" data-fortress="open-change" @click="flow.openChange()" />
      </div>
    </FieldRow>
    <FortressWindow
      v-if="s.window"
      :flow="flow"
      :state="s"
      :text="text"
      :lang="lang"
      :app="app"
      :paired-with="pairedWith"
      :phrase-qr="phraseQr"
      :keys="keys"
    />
  </template>
</template>
