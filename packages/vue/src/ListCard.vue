<script setup lang="ts">
import { computed } from "vue";
import { leavingRef, LIST_CARD_TEXT, watchButtonRowFit, type EmptyArtName, type ListCardText } from "@glimstone/core";
import Button from "./Button.vue";
import Card from "./Card.vue";
import EmptyState from "./EmptyState.vue";
import SubCard from "./SubCard.vue";

// A list on a card: its rows with the buttons at the foot, or, while it holds
// nothing, the empty state and the same buttons. The card never holds the
// fields of a new entry; Add opens a window that asks for them. The
// slot `action` is one control for the whole list at the card's top edge,
// `search` the field that filters it, and `actions` holds buttons before Add.
const props = withDefaults(
  defineProps<{
    /** The list's name, on the card's badge. */
    title: string;
    /** What the list is for, drawn as an "(i)" beside the title. */
    hint?: string;
    /** The list holds nothing yet. The card then shows its empty state alone, without rows or search. */
    empty: boolean;
    /** What is missing, such as "No folders yet". */
    emptyTitle: string;
    /** The house picture over it, such as "empty-shares" for folders. An open box by default, which a search without a match always shows. */
    art?: EmptyArtName;
    /** Says that the search found none of the entries, such as "No folder matches". The search stays, and no button leads out of it. */
    noMatch?: string;
    /** Opens the window that asks for a new entry's fields. Without it the card draws no Add, for a list whose Add stands elsewhere. */
    onAdd?: () => void;
    /** The words on Add where the list has better ones, such as "Add folder". */
    addLabel?: string;
    /** Why nothing can be added. Greys Add and stands in its bubble. */
    addRefused?: string;
    /** Fills the height its page leaves, with the buttons at the bottom. */
    fill?: boolean;
    /** It lies on a card already, where it is a sub-card. */
    nested?: boolean;
    /** The card's position in the rainbow, counted over the cards on the page. */
    hueIndex?: number;
    /** The word on Add, in the app's language; componentText(lang).listCard. */
    text?: ListCardText;
  }>(),
  { art: "empty", text: () => LIST_CARD_TEXT },
);
const lost = computed(() => !props.empty && !!props.noMatch);
const fitRow = leavingRef(watchButtonRowFit);
</script>

<template>
  <component :is="nested ? SubCard : Card" data-glim="ListCard" v-bind="nested ? {} : { 'data-fill': fill ? '' : undefined, hueIndex }" :title="title" :hint="hint">
    <template v-if="$slots.action" #[nested?`end`:`action`]><slot name="action" /></template>
    <EmptyState v-if="empty" nested :art="art" :title="emptyTitle" />
    <template v-else>
      <slot name="search" />
      <EmptyState v-if="lost" nested art="empty" :title="noMatch!" />
      <slot v-else />
    </template>
    <div v-if="($slots.actions || onAdd) && !lost" :ref="fitRow" class="glim-empty-foot">
      <slot name="actions" />
      <Button v-if="onAdd" :label="addLabel ?? text.add" label-key="add" :disabled="!!addRefused" :title="addRefused" @click="onAdd" />
    </div>
  </component>
</template>
