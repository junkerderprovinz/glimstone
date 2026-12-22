<script setup lang="ts">
import { computed, ref } from "vue";
import {
  backupCount,
  backupCredentialsRow,
  backupGuard,
  backupKept,
  backupPasswordRow,
  backupShackle,
  backupSlots,
  backupStatusLine,
  dayUnit,
  withApp,
  AUTO_BACKUP_CARD_KEYS,
  type AutoBackupCardLabelKeys,
  type AutoBackupCardText,
  type AutoBackupSettings,
} from "@glimstone/core";
import Button from "./Button.vue";
import Card from "./Card.vue";
import ConfirmButton from "./ConfirmButton.vue";
import InfoBubble from "./InfoBubble.vue";
import NumberField from "./NumberField.vue";
import PasswordField from "./PasswordField.vue";
import PathField from "./PathField.vue";
import TextField from "./TextField.vue";
import TimePicker from "./TimePicker.vue";
import Toggle from "./Toggle.vue";

// The settings card "Automatic backups" ("The automatic backups card" in the
// design language): a status band with the switch and the copies kept, the
// schedule in three tiles, the folder, and a band that says what locks the
// copies, with the schedule bound with v-model. The app keeps all of it and
// hands in the calls, so the card names no app or route. Buttons of the app's
// own, such as Export and Import, go in the slot.
const props = withDefaults(
  defineProps<{
    /** Whether a backup password is set. The password itself never comes back. */
    locked?: boolean;
    /** Sets the password, or removes it when handed an empty one. A rejection's message stands under the field. Left out, the band says how the app locks the copies (`sealed`). */
    onPassword?: (password: string) => Promise<unknown>;
    /** Without onPassword: whether the app locks the copies with its own key. False says they are not locked and warns about the folder. */
    sealed?: boolean;
    /** When the newest copy was made, or nothing yet. */
    latest?: Date | null;
    /** How many copies the folder holds, for the bar in the status band. Left out, the band has no bar. */
    stored?: number;
    /** The card's words, `componentText(lang).autoBackupCard` or the app's own. */
    text: AutoBackupCardText;
    /** The app's name, for the sentences that say it. */
    app: string;
    /** The interface language, which words the times in the status band. */
    lang: string;
    /** Asks the app for a folder. Without it the folder is typed. */
    pickFolder?: (current: string) => string | null | undefined | Promise<string | null | undefined>;
    /** The folder the copies go to while the field is empty. */
    folderPlaceholder?: string;
    /** Why the folder cannot stand, in the app's words, as a line under the field until it is fixed. */
    folderError?: string;
    /** Why the last backups went wrong, in the app's words, each a line under the status band. */
    failures?: readonly string[];
    /** The card's rainbow position. */
    hueIndex?: number;
    labelKeys?: Partial<AutoBackupCardLabelKeys>;
  }>(),
  { sealed: true, latest: null, failures: () => [] },
);
/** The schedule as the app stores it, replaced as a whole on each change. */
const value = defineModel<AutoBackupSettings>({ required: true });
/** Whether backups and exports carry the stored credentials, bound with v-model:credentials. They only go in locked, so the switch waits for a backup password or the app's key. Left unbound, the card has no such switch. */
const credentials = defineModel<boolean | undefined>("credentials", { default: undefined });

const keys = computed<AutoBackupCardLabelKeys>(() => ({ ...AUTO_BACKUP_CARD_KEYS, ...props.labelKeys }));
const typed = ref("");
const busy = ref(false);
const refused = ref<string | undefined>();
// A count stays as typed while it is no count yet, so the field can be emptied and typed again.
const days = ref<number | null | undefined>();
const keep = ref<number | null | undefined>();
const row = computed(() => backupPasswordRow(props.locked, typed.value, busy.value));
const lockedBy = computed(() => ({ locked: props.locked, passwordCall: !!props.onPassword, sealed: props.sealed }));
const carry = computed(() => backupCredentialsRow(!!credentials.value, lockedBy.value, props.text));
const guard = computed(() => backupGuard(lockedBy.value, credentials.value === undefined ? undefined : carry.value.checked, props.text, props.app));

function set(part: Partial<AutoBackupSettings>) {
  value.value = { ...value.value, ...part };
}
function count(typedCount: number | null, max: number, store: (n: number) => void, hold: (n: number | null | undefined) => void) {
  const n = backupCount(typedCount === null ? "" : String(typedCount), max);
  hold(n === null ? typedCount : undefined);
  if (n !== null) store(n);
}
function lock(password: string) {
  busy.value = true;
  refused.value = undefined;
  props
    .onPassword!(password)
    .then(
      () => (typed.value = ""),
      (e: unknown) => (refused.value = e instanceof Error ? e.message : String(e)),
    )
    .finally(() => (busy.value = false));
}
</script>

<template>
  <Card data-glim="AutoBackupCard" :title="text.title" :hint="withApp(text.hint, app)" :hue-index="hueIndex">
    <div class="glim-backup-status">
      <Toggle :model-value="value.on" :label="text.on" hide-label @update:model-value="set({ on: $event })" />
      <div class="glim-backup-status-text">
        <p class="glim-backup-state">{{ value.on ? text.running : text.stopped }}</p>
        <p class="glim-backup-line">{{ backupStatusLine(value, latest, text, lang) }}</p>
      </div>
      <div v-if="stored !== undefined" class="glim-backup-bar">
        <span class="glim-backup-slots" aria-hidden="true">
          <span v-for="(slot, i) in backupSlots(stored, value.keep, value.on)" :key="i" class="glim-backup-slot" :data-slot="slot" />
        </span>
        <span class="glim-backup-kept">{{ backupKept(stored, value.keep, text) }}</span>
      </div>
    </div>

    <p v-for="line in failures" :key="line" class="glim-backup-said" role="alert">{{ line }}</p>

    <template v-if="value.on">
      <div class="glim-backup-tiles">
        <div class="glim-backup-tile">
          <span class="glim-backup-tile-label">{{ text.everyDaysShort }}<InfoBubble v-if="text.everyDaysHint" :tip="withApp(text.everyDaysHint, app)" /></span>
          <div>
            <NumberField
              :aria-label="text.everyDays"
              :unit="dayUnit(value.everyDays, lang)"
              :min="1"
              :max="365"
              :model-value="days === undefined ? value.everyDays : days"
              @update:model-value="count($event, 365, (n) => set({ everyDays: n }), (n) => (days = n))"
              @blur="days = undefined"
            />
          </div>
        </div>
        <div v-if="value.at !== undefined" class="glim-backup-tile">
          <span class="glim-backup-tile-label">{{ text.atShort }}<InfoBubble v-if="text.atHint" :tip="withApp(text.atHint, app)" /></span>
          <div>
            <TimePicker :label="text.at" :model-value="value.at" :text="text.timePicker" @update:model-value="$event && set({ at: $event })" />
          </div>
        </div>
        <div class="glim-backup-tile">
          <span class="glim-backup-tile-label">{{ text.keepShort }}<InfoBubble v-if="text.keepHint" :tip="text.keepHint" /></span>
          <div>
            <NumberField
              :aria-label="text.keep"
              :min="1"
              :max="1000"
              :model-value="keep === undefined ? value.keep : keep"
              @update:model-value="count($event, 1000, (n) => set({ keep: n }), (n) => (keep = n))"
              @blur="keep = undefined"
            />
          </div>
        </div>
      </div>

      <div class="glim-backup-folder">
        <span class="glim-backup-folder-label">{{ text.folderShort }}<InfoBubble :tip="withApp(text.folderHint, app)" /></span>
        <span class="glim-backup-folder-field">
          <PathField
            v-if="pickFolder"
            :label="text.folder"
            :model-value="value.folder"
            :pick="pickFolder"
            :placeholder="folderPlaceholder"
            :text="{ pick: text.pick }"
            :error="folderError"
            compact
            @update:model-value="set({ folder: $event })"
          />
          <TextField
            v-else
            :label="text.folder"
            :model-value="value.folder"
            :placeholder="folderPlaceholder"
            mono
            spellcheck="false"
            :error="folderError"
            @update:model-value="set({ folder: $event })"
          />
        </span>
      </div>
    </template>

    <div :class="guard.tone === 'warn' ? 'glim-backup-guard glim-backup-guard--warn' : 'glim-backup-guard'">
      <svg class="glim-backup-lock" width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
        <path :d="backupShackle(lockedBy)" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" />
        <rect x="4" y="10" width="16" height="12" rx="2.5" fill="currentColor" />
      </svg>
      <div class="glim-backup-guard-text">
        <p class="glim-backup-guard-title">{{ guard.title }}</p>
        <p v-if="guard.line" class="glim-backup-guard-line">{{ guard.line }}</p>
      </div>
      <span v-if="credentials !== undefined" class="glim-backup-carry">
        {{ text.credentialsShort }}
        <Toggle
          :model-value="carry.checked"
          :refused="carry.refused && withApp(carry.refused, app)"
          :label="text.credentials"
          hide-label
          @update:model-value="credentials = $event"
        />
      </span>
      <template v-if="onPassword">
        <ConfirmButton
          v-if="locked"
          :label="text.passwordRemove"
          :label-key="keys.remove"
          verb="remove"
          :text="text.confirmButton"
          :disabled="!row.canRemove"
          @confirm="lock('')"
        />
        <span v-else class="glim-backup-password">
          <PasswordField v-model="typed" autocomplete="new-password" :aria-label="text.password" :text="text.passwordField" :error="refused" />
          <Button :label="text.passwordSave" :label-key="keys.save" :busy="busy" :disabled="!row.canSave" @click="lock(typed)" />
        </span>
      </template>
    </div>

    <div v-if="$slots.default" class="glim-backup-more"><slot /></div>
  </Card>
</template>
