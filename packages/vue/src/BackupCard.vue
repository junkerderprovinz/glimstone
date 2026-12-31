<script setup lang="ts">
import { computed, ref } from "vue";
import {
  backupExtension,
  backupFileName,
  backupImportQuestion,
  backupSecret,
  isBackupPasswordError,
  readBackupFile,
  saveBackupFile,
  withApp,
  BACKUP_CARD_KEYS,
  leavingRef,
  watchButtonRowFit,
  type BackupAsked,
  type BackupCardLabelKeys,
  type BackupCardText,
  type BackupExportOptions,
  type BackupFile,
  type BackupLock,
  type BackupSecretText,
} from "@glimstone/core";
import Button from "./Button.vue";
import Card from "./Card.vue";
import FieldRow from "./FieldRow.vue";
import PasswordField from "./PasswordField.vue";
import Toggle from "./Toggle.vue";
import Window from "./Window.vue";

// The settings card "Settings backup" ("The settings backup card" in the
// design language): Export writes every setting to one file, with a password
// if one is typed or sealed with the app's key, and Import puts such a file
// back after a question. The app builds, reads and checks the file, so the
// card names no route. Rows of the app's own go in the slot.
const props = withDefaults(
  defineProps<{
    /** The card's words, `componentText(lang).backupCard` or the app's own. */
    text: BackupCardText;
    /** The app's name, for the hint and the saved file's name. */
    app: string;
    /** Builds the file, locked with the password unless it is empty, or sealed with the app's key. A string or a Blob is saved as a download, and nothing back means the app saved it itself. A rejection's message stands under the buttons. */
    onExport: (password: string, options: BackupExportOptions) => Promise<string | Blob | void>;
    /** Puts the picked file in place of the settings. A BackupPasswordError asks for the password again, and any other rejection's message stands under the buttons. */
    onImport: (file: BackupFile, password: string) => Promise<unknown>;
    /** Whether a picked file is locked, so the import window asks at once: true for a password, or the words of the secret it asks for instead, such as another instance's key. */
    locked?: (file: BackupFile) => BackupLock;
    /** Reads the picked file with the secret typed and answers what it holds, a line each. The window shows the lines and imports only on a confirmation. A BackupPasswordError asks for the secret again. */
    check?: (file: BackupFile, password: string) => Promise<readonly string[]>;
    /** Offers to seal the export with the app's key in place of a password. */
    sealable?: boolean;
    /** The saved file's name, the app's name and the day where left out. */
    fileName?: string;
    /** The kinds of file Import offers, as on an <input type="file">, such as ".json,.zip,.sealed". */
    accept?: string;
    /** The card's rainbow position. */
    hueIndex?: number;
    labelKeys?: Partial<BackupCardLabelKeys>;
  }>(),
  { accept: ".json,application/json", sealable: false },
);

const keys = computed<BackupCardLabelKeys>(() => ({ ...BACKUP_CARD_KEYS, ...props.labelKeys }));
const input = ref<HTMLInputElement | null>(null);
const exporting = ref(false);
const asked = ref<BackupAsked | null>(null);
const password = ref("");
const confirmed = ref(false);
const sealed = ref(false);
const busy = ref<"export" | "import" | null>(null);
const failed = ref<string | null>(null);
// Keys the message, so each failure remounts it and shakes again.
const failures = ref(0);

function fail(e: unknown) {
  failed.value = e instanceof Error ? e.message : String(e);
  failures.value++;
}

function ask(next: BackupAsked | null) {
  password.value = "";
  asked.value = next;
}

function openExport() {
  password.value = "";
  confirmed.value = false;
  sealed.value = false;
  exporting.value = true;
}

function runExport(key: string, seal: boolean) {
  busy.value = "export";
  failed.value = null;
  props
    .onExport(key, { sealed: seal })
    .then((data) => {
      if (data) saveBackupFile(props.fileName ?? backupFileName(props.app, undefined, backupExtension(data, seal)), data);
    }, fail)
    .finally(() => (busy.value = null));
}

// Nothing was replaced on a refusal, so the window comes back for the secret.
function refused(e: unknown, file: BackupFile, secret: BackupSecretText | null, key: string) {
  if (isBackupPasswordError(e)) ask({ file, secret: secret ?? backupSecret(true, props.text), wrong: key !== "", key: "" });
  else fail(e);
}

function run(file: BackupFile, secret: BackupSecretText | null, key: string, report: readonly string[] | undefined) {
  busy.value = "import";
  failed.value = null;
  const check = props.check;
  const step = check && !report ? check(file, key).then((lines) => ask({ file, secret, wrong: false, report: lines, key })) : props.onImport(file, key);
  step.then(undefined, (e: unknown) => refused(e, file, secret, key)).finally(() => (busy.value = null));
}

function picked(e: Event) {
  void readBackupFile(e.currentTarget as HTMLInputElement).then((file) => {
    if (!file) return;
    const secret = backupSecret(props.locked?.(file), props.text);
    if (props.check && !secret) run(file, null, "", undefined);
    else ask({ file, secret, wrong: false, key: "" });
  });
}

function submitExport() {
  runExport(password.value, false);
  exporting.value = false;
}

function submitImport({ file, secret }: BackupAsked) {
  run(file, secret, password.value, undefined);
  ask(null);
}

const question = computed(() => asked.value && backupImportQuestion(asked.value, props.text, props.check !== undefined));

function typed(value: string) {
  password.value = value;
  if (asked.value?.wrong) asked.value = { ...asked.value, wrong: false };
}

const fitRow = leavingRef(watchButtonRowFit);
</script>

<template>
  <Card data-glim="BackupCard" :title="text.title" :hint="withApp(text.hint, app)" :hue-index="hueIndex">
    <!-- Neutral: the one filled accent on a page belongs to its main action. -->
    <div :ref="fitRow" class="glim-backup-actions">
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
          disabled: !sealed && !confirmed,
          onClick: () => runExport(sealed ? '' : password, sealed),
        },
      ]"
      @close="exporting = false"
    >
      <p class="glim-modal-question">{{ text.exportAsk }}</p>
      <FieldRow v-if="sealable" :label="withApp(text.seal, app)" :hint="withApp(text.sealHint, app)">
        <Toggle v-model="sealed" :label="withApp(text.seal, app)" hide-label />
      </FieldRow>
      <template v-if="!sealed">
        <p class="glim-modal-text">{{ text.exportHint }}</p>
        <form @submit.prevent="submitExport">
          <button type="submit" hidden :disabled="!confirmed" />
          <FieldRow :label="text.password">
            <PasswordField v-model="password" :text="text.passwordField" confirm optional @confirmed-change="confirmed = $event" />
          </FieldRow>
        </form>
      </template>
    </Window>

    <Window
      v-if="asked"
      :title="text.import"
      size="small"
      :close-on-backdrop="!asked.secret"
      :text="{ cancel: text.cancel, close: text.cancel }"
      :actions="[
        {
          label: text.import,
          labelKey: keys.import,
          primary: true,
          disabled: !asked.report && asked.secret !== null && password === '',
          onClick: () => run(asked!.file, asked!.secret, asked!.report ? asked!.key : password, asked!.report),
        },
      ]"
      @close="ask(null)"
    >
      <p v-if="question" class="glim-modal-question">{{ question }}</p>
      <ul v-if="asked.report" class="glim-backup-report">
        <li v-for="(line, i) in asked.report" :key="i">{{ line }}</li>
      </ul>
      <form v-else-if="asked.secret" @submit.prevent="submitImport(asked)">
        <button type="submit" hidden :disabled="password === ''" />
        <FieldRow :label="asked.secret.label">
          <PasswordField
            :model-value="password"
            :text="text.passwordField"
            :note="asked.secret.note"
            :error="asked.wrong ? asked.secret.wrong : undefined"
            @update:model-value="typed"
          />
        </FieldRow>
      </form>
    </Window>
  </Card>
</template>
