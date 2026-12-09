<script setup lang="ts">
import { computed, ref } from "vue";
import {
  backupCount,
  backupKeyRow,
  backupPasswordRow,
  latestBackup,
  withApp,
  AUTO_BACKUP_CARD_KEYS,
  type AutoBackupCardLabelKeys,
  type AutoBackupCardText,
  type AutoBackupSettings,
} from "@glimstone/core";
import Button from "./Button.vue";
import Card from "./Card.vue";
import FieldRow from "./FieldRow.vue";
import NumberField from "./NumberField.vue";
import PasswordField from "./PasswordField.vue";
import PathField from "./PathField.vue";
import Pill from "./Pill.vue";
import TextField from "./TextField.vue";
import TimePicker from "./TimePicker.vue";
import Toggle from "./Toggle.vue";

// The settings card "Automatic backups" ("The automatic backups card" in the
// design language): the switch, the schedule, the folder and the password
// that locks the copies, with the schedule bound with v-model. The app keeps
// all of it and hands in the calls, so the card names no app or route.
// Rows of the app's own, such as a backup made by hand, go in the slot.
const props = withDefaults(
  defineProps<{
    /** Whether a backup password is set. The password itself never comes back. */
    locked?: boolean;
    /** Sets the password, or removes it when handed an empty one. A rejection's message stands under the field. Left out, the row says how the app locks the copies (`sealed`). */
    onPassword?: (password: string) => Promise<unknown>;
    /** Without onPassword: whether the app locks the copies with its own key. False says they are not locked and warns about the folder. */
    sealed?: boolean;
    /** When the newest copy was made, or nothing yet. */
    latest?: Date | null;
    /** The card's words, `componentText(lang).autoBackupCard` or the app's own. */
    text: AutoBackupCardText;
    /** The app's name, for the sentences that say it. */
    app: string;
    /** The interface language, which words the time of the latest copy. */
    lang: string;
    /** Asks the app for a folder. Without it the folder is typed. */
    pickFolder?: (current: string) => string | null | undefined | Promise<string | null | undefined>;
    /** The folder the copies go to while the field is empty. */
    folderPlaceholder?: string;
    /** Why the folder cannot stand, in the app's words, as a line under the field until it is fixed. */
    folderError?: string;
    /** Why the last backups went wrong, in the app's words, each a line under the card's rows. */
    failures?: readonly string[];
    /** The card's rainbow position. */
    hueIndex?: number;
    labelKeys?: Partial<AutoBackupCardLabelKeys>;
  }>(),
  { sealed: true, latest: null, failures: () => [] },
);
/** The schedule as the app stores it, replaced as a whole on each change. */
const value = defineModel<AutoBackupSettings>({ required: true });

const keys = computed<AutoBackupCardLabelKeys>(() => ({ ...AUTO_BACKUP_CARD_KEYS, ...props.labelKeys }));
const typed = ref("");
const busy = ref(false);
const refused = ref<string | undefined>();
// A count stays as typed while it is no count yet, so the field can be emptied and typed again.
const days = ref<number | null | undefined>();
const keep = ref<number | null | undefined>();
const row = computed(() => backupPasswordRow(props.locked, typed.value, busy.value));
const keyRow = computed(() => backupKeyRow(props.sealed, props.text, props.app));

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
    <FieldRow :label="text.on">
      <span class="glim-backup-latest">
        {{ text.latest }}
        <Pill class="glim-num">{{ latestBackup(latest, text, lang) }}</Pill>
      </span>
      <Toggle :model-value="value.on" :label="text.on" hide-label @update:model-value="set({ on: $event })" />
    </FieldRow>
    <template v-if="value.on">
      <FieldRow :label="text.everyDays" :hint="withApp(text.everyDaysHint, app)">
        <NumberField
          :min="1"
          :max="365"
          :model-value="days === undefined ? value.everyDays : days"
          @update:model-value="count($event, 365, (n) => set({ everyDays: n }), (n) => (days = n))"
          @blur="days = undefined"
        />
      </FieldRow>
      <FieldRow v-if="value.at !== undefined" :label="text.at" :hint="withApp(text.atHint, app)">
        <TimePicker :model-value="value.at" :text="text.timePicker" @update:model-value="$event && set({ at: $event })" />
      </FieldRow>
      <FieldRow :label="text.keep" :hint="text.keepHint">
        <NumberField
          :min="1"
          :max="1000"
          :model-value="keep === undefined ? value.keep : keep"
          @update:model-value="count($event, 1000, (n) => set({ keep: n }), (n) => (keep = n))"
          @blur="keep = undefined"
        />
      </FieldRow>
      <FieldRow :label="text.folder" :hint="withApp(text.folderHint, app)">
        <PathField
          v-if="pickFolder"
          :model-value="value.folder"
          :pick="pickFolder"
          :placeholder="folderPlaceholder"
          :text="{ pick: text.pick }"
          :error="folderError"
          @update:model-value="set({ folder: $event })"
        />
        <TextField
          v-else
          :model-value="value.folder"
          :placeholder="folderPlaceholder"
          mono
          spellcheck="false"
          :error="folderError"
          @update:model-value="set({ folder: $event })" />
      </FieldRow>
      <FieldRow v-if="onPassword" :label="text.password" :hint="text.passwordHint">
        <span class="glim-backup-password">
          <PasswordField
            v-model="typed"
            autocomplete="new-password"
            :placeholder="locked ? text.passwordKept : undefined"
            :text="text.passwordField"
            :error="refused"
          />
          <Button
            :label="row.action === 'replace' ? text.passwordReplace : text.passwordSave"
            :label-key="row.action === 'replace' ? keys.replace : keys.save"
            :busy="busy"
            :disabled="!row.canSave"
            @click="lock(typed)"
          />
          <Button v-if="locked" :label="text.passwordRemove" :label-key="keys.remove" :disabled="!row.canRemove" @click="lock('')" />
        </span>
      </FieldRow>
      <FieldRow v-else :label="text.password" :hint="keyRow.hint" :value="keyRow.value" :tone="keyRow.tone" />
    </template>
    <p v-for="line in failures" :key="line" class="glim-backup-said" role="alert">{{ line }}</p>
    <slot />
  </Card>
</template>
