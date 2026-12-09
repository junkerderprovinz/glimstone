<script setup lang="ts">
import { computed, ref } from "vue";
import {
  backupExportReady,
  backupFileName,
  fill,
  isBackupPasswordError,
  readBackupFile,
  saveBackupFile,
  withApp,
  BACKUP_CARD_KEYS,
  type BackupCardLabelKeys,
  type BackupCardText,
  type BackupFile,
} from "@glimstone/core";
import Button from "./Button.vue";
import Card from "./Card.vue";
import FieldRow from "./FieldRow.vue";
import PasswordField from "./PasswordField.vue";
import Window from "./Window.vue";

// The settings card "Settings backup" ("The settings backup card" in the
// design language): Export writes every setting to one file, with a password
// if one is typed, and Import puts such a file back after a question. The app
// builds and reads the file, so the card names no route. Rows of the app's
// own go in the slot.
const props = withDefaults(
  defineProps<{
    /** The card's words, `componentText(lang).backupCard` or the app's own. */
    text: BackupCardText;
    /** The app's name, for the hint and the saved file's name. */
    app: string;
    /** Builds the file, locked with the password unless it is empty. A string or a Blob is saved as a download, and nothing back means the app saved it itself. A rejection's message stands under the buttons. */
    onExport: (password: string) => Promise<string | Blob | void>;
    /** Puts the picked file in place of the settings. A BackupPasswordError asks for the password again, and any other rejection's message stands under the buttons. */
    onImport: (file: BackupFile, password: string) => Promise<unknown>;
    /** Whether a picked file is locked with a password, so the import window asks for it at once. */
    locked?: (file: BackupFile) => boolean;
    /** The saved file's name, the app's name and the day where left out. */
    fileName?: string;
    /** The kinds of file Import offers, as on an <input type="file">. */
    accept?: string;
    /** The card's rainbow position. */
    hueIndex?: number;
    labelKeys?: Partial<BackupCardLabelKeys>;
  }>(),
  { accept: ".json,application/json" },
);

type Asked = { file: BackupFile; locked: boolean; wrong: boolean };

const keys = computed<BackupCardLabelKeys>(() => ({ ...BACKUP_CARD_KEYS, ...props.labelKeys }));
const input = ref<HTMLInputElement | null>(null);
const exporting = ref(false);
const asked = ref<Asked | null>(null);
const password = ref("");
const confirmed = ref(false);
const busy = ref<"export" | "import" | null>(null);
const failed = ref<string | null>(null);
// Keys the message, so each failure remounts it and shakes again.
const failures = ref(0);

function fail(e: unknown) {
  failed.value = e instanceof Error ? e.message : String(e);
  failures.value++;
}

function ask(next: Asked | null) {
  password.value = "";
  asked.value = next;
}

function openExport() {
  password.value = "";
  confirmed.value = false;
  exporting.value = true;
}

function runExport(key: string) {
  busy.value = "export";
  failed.value = null;
  props
    .onExport(key)
    .then((data) => {
      if (data) saveBackupFile(props.fileName ?? backupFileName(props.app), data);
    }, fail)
    .finally(() => (busy.value = null));
}

function runImport(file: BackupFile, key: string) {
  busy.value = "import";
  failed.value = null;
  props
    .onImport(file, key)
    .then(undefined, (e: unknown) => {
      // Nothing was replaced, so the window comes back for the password.
      if (isBackupPasswordError(e)) ask({ file, locked: true, wrong: key !== "" });
      else fail(e);
    })
    .finally(() => (busy.value = null));
}

function picked(e: Event) {
  void readBackupFile(e.currentTarget as HTMLInputElement).then((file) => {
    if (file) ask({ file, locked: props.locked?.(file) ?? false, wrong: false });
  });
}

function typed(value: string) {
  password.value = value;
  if (asked.value?.wrong) asked.value = { ...asked.value, wrong: false };
}
</script>

<template>
  <Card data-glim="BackupCard" :title="text.title" :hint="withApp(text.hint, app)" :hue-index="hueIndex">
    <!-- Neutral: the one filled accent on a page belongs to its main action. -->
    <div class="glim-backup-actions">
      <Button :label="text.export" :label-key="keys.export" :busy="busy === 'export'" :disabled="busy !== null" @click="openExport" />
      <Button :label="text.import" :label-key="keys.import" :busy="busy === 'import'" :disabled="busy !== null" @click="input?.click()" />
      <input ref="input" type="file" :accept="accept" hidden @change="picked" />
    </div>
    <p v-if="failed" :key="failures" class="glim-backup-said glim-shake" role="alert">{{ failed }}</p>
    <slot />

    <Window
      v-if="exporting"
      :title="text.export"
      size="small"
      :close-on-backdrop="false"
      :text="{ cancel: text.cancel, close: text.cancel }"
      :actions="[
        {
          label: text.export,
          labelKey: keys.export,
          primary: true,
          disabled: !backupExportReady(password, confirmed),
          onClick: () => runExport(password),
        },
      ]"
      @close="exporting = false"
    >
      <p class="glim-modal-question">{{ text.exportAsk }}</p>
      <p class="glim-modal-text">{{ text.exportHint }}</p>
      <FieldRow :label="text.password">
        <PasswordField v-model="password" :text="text.passwordField" confirm @confirmed-change="confirmed = $event" />
      </FieldRow>
    </Window>

    <Window
      v-if="asked"
      :title="text.import"
      size="small"
      :close-on-backdrop="!asked.locked"
      :text="{ cancel: text.cancel, close: text.cancel }"
      :actions="[
        {
          label: text.import,
          labelKey: keys.import,
          primary: true,
          disabled: asked.locked && password === '',
          onClick: () => runImport(asked!.file, password),
        },
      ]"
      @close="ask(null)"
    >
      <p class="glim-modal-question">{{ fill(text.importAsk, { file: asked.file.name }) }}</p>
      <FieldRow v-if="asked.locked" :label="text.password">
        <PasswordField
          :model-value="password"
          :text="text.passwordField"
          :note="text.locked"
          :error="asked.wrong ? text.wrongPassword : undefined"
          @update:model-value="typed"
        />
      </FieldRow>
    </Window>
  </Card>
</template>
