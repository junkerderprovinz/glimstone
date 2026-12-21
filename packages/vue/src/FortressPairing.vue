<script setup lang="ts">
import { computed, onBeforeUnmount, shallowRef } from "vue";
import { createFortressFlow, fill, type ChangeAnswer, type FortressAnswer, type FortressText, type PhraseAnswer } from "@glimstone/core";
import Badge from "./Badge.vue";
import Button from "./Button.vue";
import Card from "./Card.vue";
import ConfirmButton from "./ConfirmButton.vue";
import FieldRow from "./FieldRow.vue";
import FortressPhraseRow from "./FortressPhraseRow.vue";
import FortressWindow from "./FortressWindow.vue";
import { useRefused } from "./fortressParts";

// The fortress card in the app's pairing settings: whether the app is in, with
// stepping out and back, or leaving behind a window that says what it does,
// and the rows an app adds. The default slot holds rows
// of the app's own above the phrase, such as the name the instance goes by.
// Without a phrase card of its own, the card also holds Show phrase and Change.
const props = defineProps<{
  text: FortressText;
  lang: string;
  app: { id: string; name: string };
  /** Leaves for good, behind a window. An app that pairing put in the fortress passes `onStepOut` and `onRejoin` instead. */
  onLeave?: () => Promise<FortressAnswer>;
  /** Steps out and keeps the place, asking on the button's second press. */
  onStepOut?: () => Promise<FortressAnswer>;
  onRejoin?: () => Promise<FortressAnswer>;
  steppedOut?: boolean;
  /** `password` is set where `phrasePassword` asks for it first. Without it there is no Show phrase here. */
  onShowPhrase?: (password?: string) => Promise<PhraseAnswer>;
  /** Asks for the app's password before the phrase shows. */
  phrasePassword?: boolean;
  /** What the QR code beside the words carries, the words alone without it. */
  phraseQr?: (words: string[]) => string;
  /** Without it there is no way to change the phrase here, for an app that cannot keep a new one. */
  onChangePhrase?: () => Promise<ChangeAnswer>;
  /** The devices whose pairing ends with leaving. */
  pairedWith?: string[];
  /** A sentence of the app's own for the leave window, such as what stays as it is. */
  leaveNote?: string;
  labelKeys?: Partial<Record<"leave" | "rejoin" | "showPhrase" | "changePhrase" | "copy", string>>;
  hueIndex?: number;
}>();

const flow = createFortressFlow(() => ({ ...props, failed: props.text.failed }));
const s = shallowRef(flow.state());
const stop = flow.subscribe(() => (s.value = flow.state()));
onBeforeUnmount(stop);
const root = useRefused(() => s.value);

const keys = computed(() => ({
  join: "fortressJoin",
  leave: "fortressLeave",
  rejoin: "fortressRejoin",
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
  <Card data-glim="FortressPairing" :title="text.pairing" :hue-index="hueIndex">
    <slot />
    <FortressPhraseRow
      v-if="!steppedOut"
      :text="text"
      :lang="lang"
      :app="app"
      :on-show-phrase="onShowPhrase"
      :phrase-password="phrasePassword"
      :phrase-qr="phraseQr"
      :on-change-phrase="onChangePhrase"
      :paired-with="pairedWith"
      :label-keys="labelKeys"
    />
    <div v-if="onStepOut || onRejoin" ref="root" class="glim-fortress-membership">
      <FieldRow :label="text.yourFortress" :hint="fill(text.byDefault, { app: app.name })">
        <Badge :tone="steppedOut ? 'neutral' : 'ok'">{{ steppedOut ? text.steppedOut : text.inFortress }}</Badge>
        <Button
          v-if="steppedOut && onRejoin"
          :label="text.rejoin"
          :label-key="keys.rejoin"
          :busy="s.busy === 'rejoin'"
          data-fortress="rejoin"
          @click="flow.rejoin()"
        />
        <ConfirmButton
          v-else-if="!steppedOut && onStepOut"
          :label="text.leave"
          :label-key="keys.leave"
          :question="text.stepOutAsk"
          :busy="s.busy === 'stepOut'"
          data-fortress="stepOut"
          @confirm="flow.stepOut()"
        />
      </FieldRow>
      <p v-if="!s.window && s.error" class="glim-fortress-error" role="alert">{{ s.error }}</p>
    </div>
    <FieldRow v-else :label="text.leaveRow" :hint="fill(text.leaveAbout, { app: app.name })">
      <Button :label="text.leaveConfirm" :label-key="keys.leave" data-fortress="open-leave" @click="flow.openLeave()" />
    </FieldRow>
    <!-- Rows of the app's own below leaving, such as the switch for the other apps. -->
    <slot name="after" />
    <FortressWindow
      v-if="s.window"
      :flow="flow"
      :state="s"
      :text="text"
      :lang="lang"
      :app="app"
      :paired-with="pairedWith"
      :leave-note="leaveNote"
      :phrase-qr="phraseQr"
      :keys="keys"
    />
  </Card>
</template>
