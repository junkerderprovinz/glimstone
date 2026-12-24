<script setup lang="ts">
import { computed, onBeforeUnmount, shallowRef, watch } from "vue";
import {
  appPasswordReady,
  APP_PASSWORD_CARD_KEYS,
  createAppPasswordCardFlow,
  leavingRef,
  showTileRefusal,
  signInShortHint,
  watchButtonRowFit,
  withApp,
  type AppPasswordAnswer,
  type AppPasswordCardLabelKeys,
  type AppPasswordCardText,
  type ToastSeverity,
} from "@glimstone/core";
import Button from "./Button.vue";
import Card from "./Card.vue";
import EmptyState from "./EmptyState.vue";
import FieldRow from "./FieldRow.vue";
import FieldRowGroup from "./FieldRowGroup.vue";
import { IconCancel } from "./glyphs";
import PasswordField from "./PasswordField.vue";

// The settings card "Password" of an app without a sign-in ("The app password
// card" in the design language): sets, changes and removes the password that
// encrypts what the app keeps.
const props = withDefaults(
  defineProps<{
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
  }>(),
  { minPassword: 12 },
);

const flow = createAppPasswordCardFlow(() => props);
const s = shallowRef(flow.state());
onBeforeUnmount(flow.subscribe(() => (s.value = flow.state())));
watch(
  () => s.value.refusal?.count,
  (_, __, onCleanup) => onCleanup(showTileRefusal(s.value.refusal)),
  { flush: "post" },
);
const keys = computed<AppPasswordCardLabelKeys>(() => ({ ...APP_PASSWORD_CARD_KEYS, ...props.labelKeys }));
const setting = computed(() => s.value.form === "set");
const ready = computed(() => appPasswordReady(s.value, props.passwordSet));
const fitRow = leavingRef(watchButtonRowFit);
</script>

<template>
  <Card data-glim="AppPasswordCard" :title="text.title" :hint="withApp(text.hint, app)" :hue-index="hueIndex" data-signin-card="password">
    <form class="glim-signin-tile-body" @submit.prevent="flow.submit()">
      <EmptyState v-if="s.form === null && !passwordSet" nested art="signin-password" :title="text.none" />
      <FieldRowGroup v-else>
        <FieldRow v-if="s.form === null" :label="text.title" :value="text.set" />
        <FieldRow v-else-if="passwordSet" :label="text.current">
          <PasswordField autocomplete="current-password" :model-value="s.current" :text="text.passwordField" :error="s.wrong ? text.wrong : undefined" @update:model-value="flow.set('current', $event)" />
        </FieldRow>
        <FieldRow v-if="setting" :label="text.next">
          <PasswordField
            confirm
            :model-value="s.next"
            :text="text.passwordField"
            :note="signInShortHint(text.short, s.next, minPassword)"
            @update:model-value="flow.set('next', $event)"
            @confirmed-change="flow.setConfirmed"
          />
        </FieldRow>
      </FieldRowGroup>
      <p v-if="s.form === 'remove'" class="glim-signin-tile-text">{{ withApp(text.removeText, app) }}</p>
      <div :ref="fitRow" class="glim-signin-tile-foot glim-empty-foot">
        <template v-if="s.form === null">
          <Button v-if="passwordSet" :label="text.remove" :label-key="keys.remove" @click="flow.open('remove')" />
          <Button :label="passwordSet ? text.change : text.add" :label-key="passwordSet ? keys.change : keys.add" @click="flow.open('set')" />
        </template>
        <template v-else>
          <Button :label="text.cancel" label-key="common.cancel" :glyph="IconCancel" @click="flow.cancel()" />
          <Button
            type="submit"
            :label="setting ? text.save : text.remove"
            :label-key="setting ? keys.save : keys.remove"
            :tone="setting ? 'accent' : 'neutral'"
            :busy="s.busy"
            :disabled="!ready && !s.busy"
            data-signin-tile="app-password"
          />
        </template>
      </div>
    </form>
  </Card>
</template>
