<script setup lang="ts">
import { computed, ref } from "vue";
import {
  backupCount,
  backupCredentialsRow,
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
import ConfirmButton from "./ConfirmButton.vue";
import FieldRow from "./FieldRow.vue";
import FieldRowGroup from "./FieldRowGroup.vue";
import NumberField from "./NumberField.vue";
import PasswordField from "./PasswordField.vue";
import PathField from "./PathField.vue";
import Pill from "./Pill.vue";
import SubCard from "./SubCard.vue";
import TextField from "./TextField.vue";
import TimePicker from "./TimePicker.vue";
import Toggle from "./Toggle.vue";

// The settings card "Automatic backups" ("The automatic backups card" in the
// design language), in titled groups: the plan with its switch, the folder,
// and what locks the copies, with the schedule bound with v-model. Each row
// ends in one action at most. The app keeps all of it and hands in the calls,
// so the card names no app or route. Rows of the app's own, such as a backup
// made by hand, go in the slot.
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
    /** The heading over the slot's rows, which then stand as a group of their own, such as "File" over export and import. */
    moreTitle?: string;
  }>(),
  { sealed: true, latest: null, failures: () => [] },
);
/** The schedule as the app stores it, replaced as a whole on each change. */
const value = defineModel<AutoBackupSettings>({ required: true });
/** Whether backups and exports carry the stored credentials, bound with v-model:credentials. They only go in locked, so the switch waits for a backup password or the app's key. Left unbound, the card has no such switch. */
const credentials = defineModel<boolean | undefined>("credentials");

const keys = computed<AutoBackupCardLabelKeys>(() => ({ ...AUTO_BACKUP_CARD_KEYS, ...props.labelKeys }));
const typed = ref("");
const busy = ref(false);
const refused = ref<string | undefined>();
// A count stays as typed while it is no count yet, so the field can be emptied and typed again.
const days = ref<number | null | undefined>();
const keep = ref<number | null | undefined>();
const row = computed(() => backupPasswordRow(props.locked, typed.value, busy.value));
const keyRow = computed(() => backupKeyRow(props.sealed, props.text, props.app));
const carry = computed(() => backupCredentialsRow(!!credentials.value, { locked: props.locked, passwordCall: !!props.onPassword, sealed: props.sealed }, props.text));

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
    <SubCard :title="text.groupPlan">
      <FieldRowGroup>
        <FieldRow :label="text.on">
          <Toggle :model-value="value.on" @update:model-value="set({ on: $event })" />
        </FieldRow>
        <FieldRow :label="text.latest" :value="latestBackup(latest, text, lang)" />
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
        </template>
      </FieldRowGroup>
    </SubCard>
    <SubCard v-if="value.on" :title="text.groupPlace">
      <FieldRowGroup>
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
      </FieldRowGroup>
    </SubCard>
    <SubCard :title="text.groupProtect">
      <FieldRowGroup>
        <FieldRow v-if="!onPassword" :label="text.password" :hint="keyRow.hint" :value="keyRow.value" :tone="keyRow.tone" />
        <template v-else-if="locked">
          <FieldRow :label="text.password" :hint="text.passwordHint">
            <span class="glim-backup-password">
              <Pill>{{ text.passwordKept }}</Pill>
              <ConfirmButton :label="text.passwordRemove" :label-key="keys.remove" verb="remove" :text="text.confirmButton" :disabled="!row.canRemove" @confirm="lock('')" />
            </span>
          </FieldRow>
          <FieldRow :label="text.passwordNew">
            <span class="glim-backup-password">
              <PasswordField v-model="typed" autocomplete="new-password" :text="text.passwordField" :error="refused" />
              <Button :label="text.passwordReplace" :label-key="keys.replace" :busy="busy" :disabled="!row.canSave" @click="lock(typed)" />
            </span>
          </FieldRow>
        </template>
        <FieldRow v-else :label="text.password" :hint="text.passwordHint">
          <span class="glim-backup-password">
            <PasswordField v-model="typed" autocomplete="new-password" :text="text.passwordField" :error="refused" />
            <Button :label="text.passwordSave" :label-key="keys.save" :busy="busy" :disabled="!row.canSave" @click="lock(typed)" />
          </span>
        </FieldRow>
        <FieldRow v-if="credentials !== undefined" :label="text.credentials" :hint="text.credentialsHint">
          <Toggle :model-value="carry.checked" :refused="carry.refused && withApp(carry.refused, app)" @update:model-value="credentials = $event" />
        </FieldRow>
      </FieldRowGroup>
    </SubCard>
    <p v-for="line in failures" :key="line" class="glim-backup-said" role="alert">{{ line }}</p>
    <SubCard v-if="moreTitle && $slots.default" :title="moreTitle"><slot /></SubCard>
    <slot v-else />
  </Card>
</template>
