<script setup lang="ts">
import { computed, onBeforeUnmount, shallowRef, watch } from "vue";
import {
  createEncryptionCardFlow,
  encryptionBand,
  encryptionCodesLeft,
  encryptionCodesWords,
  encryptionPasswordError,
  ENCRYPTION_CARD_KEYS,
  leavingRef,
  showTileRefusal,
  watchButtonRowFit,
  withApp,
  type EncryptionCardLabelKeys,
  type EncryptionCardText,
  type EncryptionCodesAnswer,
  type EncryptionKey,
  type ToastSeverity,
} from "@glimstone/core";
import Button from "./Button.vue";
import Card from "./Card.vue";
import ConfirmButton from "./ConfirmButton.vue";
import FieldRow from "./FieldRow.vue";
import FieldRowGroup from "./FieldRowGroup.vue";
import { IconCancel } from "./glyphs";
import GuardLock from "./GuardLock.vue";
import PasswordField from "./PasswordField.vue";
import Pill from "./Pill.vue";
import Window from "./Window.vue";
import type { WindowAction } from "./windowParts";

// The settings card "Encryption" ("The encryption card" in the design
// language): a band that says whether what the app keeps is encrypted, and the
// recovery codes with the window that shows new ones once. The `picture` slot
// holds a picture of the app's own above everything else, and the default slot
// rows of its own on the same subject, such as the encryption of its backups.
const props = withDefaults(
  defineProps<{
    /** How the app's key is kept, as the app read it. */
    encryption: EncryptionKey;
    /** Whether a password is set, which tells one nobody has signed in with yet from none at all. */
    passwordSet?: boolean;
    /** Nobody is signed in, since the sign-in is turned off, so the card asks for the current password before new codes. */
    signedOff?: boolean;
    /**
     * Makes new recovery codes and hands them over, or null when nothing was made and the app has said why.
     * While the sign-in is off it gets the password and may answer "wrongPassword" or "throttled". A rejection's message goes to `notify`.
     */
    onNewCodes: (password?: string) => Promise<EncryptionCodesAnswer>;
    /** Saves the codes as a file in place of the browser's download, for a desktop window that asks where. */
    onDownload?: (name: string, content: string) => void;
    /** Puts what was copied, or why no codes were made, into the app's toasts. */
    notify?: (message: string, severity: ToastSeverity) => void;
    /** The card's words, `componentText(lang).encryptionCard` or the app's own. */
    text: EncryptionCardText;
    /** The app's name, for the sentences that say it and the file of codes. */
    app: string;
    /** A code also stands in for the password or the phone at sign-in, so the row and the window say so. `SignInTile` takes the same option. */
    oneSetOfCodes?: boolean;
    /** The card's rainbow position. */
    hueIndex?: number;
    labelKeys?: Partial<EncryptionCardLabelKeys>;
  }>(),
  { passwordSet: false, signedOff: false, oneSetOfCodes: false },
);

const flow = createEncryptionCardFlow(() => props);
const s = shallowRef(flow.state());
onBeforeUnmount(flow.subscribe(() => (s.value = flow.state())));
watch(
  () => s.value.refusal?.count,
  (_, __, onCleanup) => onCleanup(showTileRefusal(s.value.refusal)),
  { flush: "post" },
);
const keys = computed<EncryptionCardLabelKeys>(() => ({ ...ENCRYPTION_CARD_KEYS, ...props.labelKeys }));
const codes = computed(() => encryptionCodesWords(props.text, props.oneSetOfCodes));
const band = computed(() => encryptionBand(props.encryption, props.passwordSet, props.text, props.app));
const actions = computed<WindowAction[]>(() => [
  { label: props.text.copy, labelKey: keys.value.copy, onClick: () => (void flow.copy(), false) },
  { label: props.text.download, labelKey: keys.value.download, onClick: () => (flow.download(), false) },
  { label: props.text.saved, labelKey: keys.value.saved, primary: true, wayOut: true },
]);

const fitRow = leavingRef(watchButtonRowFit);
</script>

<template>
  <Card data-glim="EncryptionCard" :title="text.title" :hint="withApp(text.hint, app)" :hue-index="hueIndex" data-signin-card="encryption">
    <div class="glim-signin-tile-body">
      <slot name="picture" />
      <div :class="band.tone === 'warn' ? 'glim-backup-guard glim-backup-guard--warn' : 'glim-backup-guard'">
        <GuardLock :shackle="band.shackle" />
        <div class="glim-backup-guard-text">
          <p class="glim-backup-guard-title">{{ band.title }}</p>
          <p class="glim-backup-guard-line">{{ band.line }}</p>
        </div>
      </div>
      <FieldRowGroup v-if="encryption.sealed || $slots.default">
        <FieldRow v-if="encryption.sealed" :label="text.codes" :hint="codes.hint">
          <Pill class="glim-num">{{ encryptionCodesLeft(encryption.codes, text) }}</Pill>
          <ConfirmButton
            v-if="!s.asking && encryption.codes > 0"
            :label="text.codesAgain"
            :label-key="keys.again"
            verb="overwrite"
            :text="text.confirmButton"
            :busy="s.busy"
            data-signin-tile="encryption-codes"
            @confirm="flow.make()"
          />
          <Button v-else-if="!s.asking" :label="text.codesNew" :label-key="keys.create" :busy="s.busy" data-signin-tile="encryption-codes" @click="flow.make()" />
        </FieldRow>
        <template v-if="s.asking">
          <FieldRow :label="text.current">
            <PasswordField
              autocomplete="current-password"
              :model-value="s.password"
              :text="text.passwordField"
              :error="encryptionPasswordError(s, text)"
              @update:model-value="flow.setPassword($event)"
              @keydown.enter.prevent="flow.make()"
            />
          </FieldRow>
          <div :ref="fitRow" class="glim-signin-tile-foot">
            <Button :label="text.cancel" label-key="common.cancel" :glyph="IconCancel" @click="flow.cancel()" />
            <Button
              :label="text.codesNew"
              :label-key="keys.create"
              tone="accent"
              :busy="s.busy"
              :disabled="s.password === '' && !s.busy"
              data-signin-tile="encryption-codes"
              @click="flow.make()"
            />
          </div>
        </template>
        <slot />
      </FieldRowGroup>
    </div>
    <Window v-if="s.codes" :title="text.codes" :text="{ cancel: text.saved, close: text.saved }" :close-on-backdrop="false" :actions="actions" @close="flow.close()">
      <div class="glim-signin-tile-body">
        <p class="glim-signin-tile-text">{{ codes.text }}</p>
        <ul class="glim-signin-tile-codes glim-signin-tile-codes--long">
          <li v-for="code in s.codes" :key="code">{{ code }}</li>
        </ul>
      </div>
    </Window>
  </Card>
</template>
