<script setup lang="ts">
import { computed, onMounted, ref, shallowRef } from "vue";
import {
  folderCrumbs,
  folderCrumbsText,
  folderMade,
  folderMatches,
  folderNoAnswerLine,
  folderOpen,
  folderRowKey,
  folderSearchKey,
  isTileMark,
  pickerHue,
  pickMarkClass,
  pickTileStyle,
  type FolderBrowse,
  type FolderListing,
  type FolderWindowText,
} from "@glimstone/core";
import BrandMark from "./BrandMark.vue";
import BusyRing from "./BusyRing.vue";
import Button from "./Button.vue";
import GlyphField from "./GlyphField.vue";
import { IconAdd, IconBack, IconCheck, IconClose, IconFolder, IconForward, IconResetArrow, IconSearch } from "./glyphs";
import IconButton from "./IconButton.vue";
import ReadmeButton from "./ReadmeButton.vue";
import Toggle from "./Toggle.vue";
import Window from "./Window.vue";
import type { FolderWindowPlace, WindowAction } from "./windowParts";

// The folder window ("The folder window" in design-language.md): a folder that
// really exists, walked to instead of typed, where a typo would only show up
// later as a job that copied nothing. The app lists the folders through
// browse; the window keeps where it stands, and Use this folder emits `pick`
// with the open folder. The caller closes it then. v-model:show-hidden turns
// on the switch for hidden folders at the start of the foot.
const props = withDefaults(
  defineProps<{
    /** Where the window begins. A path it cannot list opens the top of the tree. */
    path?: string;
    browse: FolderBrowse;
    /** Makes a folder in `parent` and answers with its path, or rejects with the reason. Without it there is no New folder row. */
    makeFolder?: (parent: string, name: string) => Promise<string>;
    /** Drives and remotes the tree cannot be walked to, as tiles above the folders. */
    places?: FolderWindowPlace[];
    /** The notch's words, the window's own title unless set, such as a folder on a named machine. */
    title?: string;
    text: FolderWindowText;
  }>(),
  { path: "", places: () => [] },
);
/** Whether hidden folders are listed. Left out, the foot has no switch for them. */
const showHidden = defineModel<boolean | undefined>("showHidden", { default: undefined });
const emit = defineEmits<{ pick: [path: string]; close: [] }>();

const hue = pickerHue();
const at = shallowRef<FolderListing | null>(null);
// The folder being read, named in the band before it answers, so the one
// just left never passes for it.
const opening = ref<string | null>(props.path);
const query = ref("");
const error = ref("");
// The path whose place did not answer, to be asked for again.
const silent = ref("");
// null while the name row is closed.
const naming = ref<string | null>(null);
const field = shallowRef<{ input: HTMLInputElement | null } | null>(null);
const list = shallowRef<HTMLUListElement | null>(null);
const newRow = shallowRef<HTMLButtonElement | null>(null);
const searchField = () => field.value?.input ?? null;
// Only the folder asked for last may answer, however late the others come in.
let ticket = 0;

async function go(path: string, fallback = false, hidden = showHidden.value ?? false) {
  const mine = ++ticket;
  opening.value = path;
  error.value = "";
  const answer = await folderOpen(props.browse, path, hidden, fallback);
  if (mine !== ticket) return;
  opening.value = null;
  silent.value = answer.silent;
  if (!answer.listing) {
    error.value = answer.error;
    return;
  }
  // A filter typed for one folder rarely fits the next.
  if (answer.listing.path !== at.value?.path) query.value = "";
  at.value = answer.listing;
}
onMounted(() => void go(props.path, true));

async function create() {
  if (!at.value || !props.makeFolder || naming.value === null || naming.value.trim() === "") return;
  const made = await folderMade(props.makeFolder, at.value.path, naming.value);
  if (made.error) {
    error.value = made.error;
    return;
  }
  naming.value = null;
  await go(made.path);
}

// The name row takes the place of New folder, so its field asks for the focus as it comes.
const vFocus = { mounted: (el: HTMLElement) => el.focus() };

function giveUpName() {
  naming.value = null;
  requestAnimationFrame(() => newRow.value?.focus());
}

function flipHidden(next: boolean) {
  showHidden.value = next;
  // The top holds no hidden folders, so only an open folder is listed again.
  if (at.value?.path) void go(at.value.path, false, next);
}

function clear() {
  query.value = "";
  searchField()?.focus();
}

const used = (e: KeyboardEvent, handled: boolean) => {
  if (!handled) return;
  e.preventDefault();
  e.stopPropagation();
};
const onSearchKey = (e: KeyboardEvent) => used(e, folderSearchKey(e.key, query.value, list.value, () => (query.value = "")));
const onRowKey = (e: KeyboardEvent) => used(e, folderRowKey(e.key, e.currentTarget as Element, list.value!, searchField()));
function onNameKey(e: KeyboardEvent) {
  if (e.key === "Enter") void create();
  // Escape gives up the name, not the whole window.
  else if (e.key === "Escape") giveUpName();
  else return;
  used(e, true);
}

const busy = computed(() => opening.value !== null);
const here = computed(() => opening.value ?? at.value?.path ?? "");
const crumbs = computed(() => folderCrumbs(here.value, busy.value ? "" : at.value?.shown, props.places));
const listed = computed(() => (at.value ? folderMatches(at.value.entries, query.value) : []));
const actions = computed<WindowAction[]>(() => [
  {
    label: props.text.choose,
    labelKey: "apply",
    glyph: IconCheck,
    primary: true,
    disabled: busy.value || !at.value?.path,
    onClick: () => {
      if (at.value?.path) emit("pick", at.value.path);
      return false;
    },
  },
]);
function openPlace(place: FolderWindowPlace) {
  if (place.whole) emit("pick", place.path);
  else void go(place.path);
}
</script>

<template>
  <Window
    data-glim="FolderWindow"
    :title="title ?? text.title"
    :class="['glim-folder-window', { 'glim-hue': hue }]"
    :style="hue ?? undefined"
    :text="{ cancel: text.cancel, close: text.close }"
    :actions="actions"
    @close="emit('close')"
  >
    <template v-if="showHidden !== undefined" #start>
      <Toggle :model-value="showHidden" :label="text.hidden" @update:model-value="flipHidden" />
    </template>
    <div class="glim-folder-band">
      <span class="glim-folder-mark"><IconFolder /></span>
      <span class="glim-folder-band-label">{{ text.selected }}</span>
      <span v-if="crumbs.length === 0" class="glim-folder-top">{{ text.places }}</span>
      <span v-else class="glim-folder-path" :title="folderCrumbsText(crumbs)" dir="ltr">
        <span v-for="(c, i) in crumbs" :key="c.path"
          ><span v-if="c.before" class="glim-folder-sep">{{ c.before }}</span
          ><span v-if="i === crumbs.length - 1" class="glim-folder-crumb--here">{{ c.label }}</span
          ><button v-else type="button" class="glim-folder-crumb" :disabled="busy" @click="go(c.path)">{{ c.label }}</button></span
        >
      </span>
    </div>

    <p v-if="error" class="glim-folder-error" role="alert">{{ error }}</p>

    <div v-if="silent && !busy" class="glim-folder-silent" role="alert">
      <p>{{ folderNoAnswerLine(text, silent, places) }}</p>
      <Button :label="text.retry" label-key="retry" :glyph="IconResetArrow" @click="go(silent)" />
    </div>

    <!-- Drives and remotes cannot be walked to, so they stand as tiles and open like any folder. -->
    <ul v-if="places.length > 0" class="glim-provider-pick" :aria-label="text.places">
      <li v-for="p in places" :key="p.path" :style="pickTileStyle(p.mark)">
        <ReadmeButton brand="house" :parts="[{ name: p.label, sub: p.sub, onClick: () => openPlace(p) }]" :mark-class="pickMarkClass(p.mark)">
          <template v-if="p.mark" #mark>
            <BrandMark v-if="isTileMark(p.mark)" :svg="p.mark.svg" :hover="p.mark.hover" />
            <component :is="p.mark" v-else />
          </template>
        </ReadmeButton>
      </li>
    </ul>

    <GlyphField
      ref="field"
      v-model="query"
      class="glim-folder-search"
      :glyph="IconSearch"
      type="search"
      :label="text.search"
      :placeholder="text.search"
      spellcheck="false"
      autocomplete="off"
      @keydown="onSearchKey"
    >
      <template v-if="query" #after>
        <IconButton :tip="text.clear" :glyph="IconClose" @click="clear" />
      </template>
    </GlyphField>
    <ul ref="list" class="glim-well glim-folder-list">
      <li v-if="at?.path">
        <button type="button" class="glim-folder-row glim-folder-row--up" @keydown="onRowKey" @click="go(at.parent ?? '')">
          <IconBack />{{ text.up }}
        </button>
      </li>
      <li v-if="busy" class="glim-folder-note"><BusyRing size="small" :delay="0" />{{ text.loading }}</li>
      <template v-else-if="listed.length === 0">
        <li v-if="at?.path || query" class="glim-folder-note">{{ query && at?.entries.length ? text.none : text.empty }}</li>
      </template>
      <template v-else>
        <li v-for="e in listed" :key="e.path">
          <button type="button" class="glim-folder-row" @keydown="onRowKey" @click="go(e.path)">
            <span class="glim-folder-mark"><IconFolder /></span>
            <span class="glim-folder-name">{{ e.name }}</span>
            <span class="glim-folder-chevron" aria-hidden="true"><IconForward /></span>
          </button>
        </li>
      </template>
      <li v-if="makeFolder && at?.path && !busy && naming === null">
        <button ref="newRow" type="button" class="glim-folder-row glim-folder-row--new" @keydown="onRowKey" @click="naming = ''">
          <IconAdd />{{ text.newFolder }}
        </button>
      </li>
      <li v-if="naming !== null" class="glim-folder-naming">
        <input
          v-model="naming"
          v-focus
          class="glim-input glim-input--mono"
          :aria-label="text.newFolder"
          :placeholder="text.newFolder"
          spellcheck="false"
          autocomplete="off"
          @keydown="onNameKey"
        />
        <Button :label="text.create" label-key="add" :glyph="IconAdd" :disabled="naming.trim() === '' || busy" @click="create" />
        <Button :label="text.cancel" label-key="common.cancel" :glyph="IconClose" @click="giveUpName" />
      </li>
    </ul>
  </Window>
</template>
