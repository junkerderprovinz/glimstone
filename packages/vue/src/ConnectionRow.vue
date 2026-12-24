<script setup lang="ts">
import { computed, type Component } from "vue";
import { CONNECTION_STATE_TEXT, connectionButtons, connectionStateBadge, connectionTestFace, connectionTile, type ConnectionRowLabelKeys, type ConnectionRowText, type ConnectionState, type ConnectionStateText, type ConnectionTest, type TileMark } from "@glimstone/core";
import Badge from "./Badge.vue";
import BrandMark from "./BrandMark.vue";
import Button from "./Button.vue";
import { IconCheck, IconClose, IconPencil, IconTrash } from "./glyphs";
import type { ConnectionAction } from "./windowParts";

// A connected service or account as a compact row ("Connections" in the design
// language): its mark lit on a tile the row's whole height, its name with the
// `badges` slot and its state at the top right, one quiet line on where it
// leads, the default slot for more
// lines, the `control` slot for a switch at the end of the name's line, and at
// the end the app's own actions, then its test, edit and remove.
// A built-in button stands only where its listener is passed.
const props = withDefaults(defineProps<{
  /** The service's name, also the row's accessible name. */
  name: string;
  /** A brand's mark from a catalog, which stands on its own colour, or one of the app's glyphs, which stands on the accent. */
  mark: TileMark | Component;
  /** One quiet line under the name, such as who is signed in or where it connects. */
  status?: string;
  /** How the last check went, as a badge at the top right: Connected, Not checked, a limit, or Not connected. */
  state?: ConnectionState;
  /** The app's own words for the state, such as the limit only it can name. */
  stateLabel?: string;
  /** The words of the states, from `componentText(lang).connectionRow`. */
  stateText?: ConnectionStateText;
  /** Where the test stands: `busy` while it runs, then `tone` and a `title` with what it found. */
  test?: ConnectionTest;
  /** Buttons of the app's own, such as Mount, before Test, Edit and Remove, so those keep their places at the end. */
  actions?: ConnectionAction[];
  text: ConnectionRowText;
  labelKeys?: Partial<ConnectionRowLabelKeys>;
  onTest?: () => void;
  onEdit?: () => void;
  onRemove?: () => void;
}>(), { stateText: () => CONNECTION_STATE_TEXT });

// On a phone the buttons show their glyphs alone, so they keep to one line.
const NARROW = 640;

const tile = computed(() => connectionTile(props.mark));
const badge = computed(() => connectionStateBadge(props.state, props.stateText, props.stateLabel));
const buttons = computed(() =>
  connectionButtons(props, { test: IconCheck, edit: IconPencil, remove: IconTrash }).map((b) => {
    const face = connectionTestFace(b);
    return { ...b, face, glyph: face.outcome === "check" ? IconCheck : face.outcome === "cross" ? IconClose : b.glyph };
  }),
);
</script>

<template>
  <div data-glim="ConnectionRow" role="group" :aria-label="name" class="glim-well glim-connection">
    <span class="glim-connection-tile" :style="tile.style" aria-hidden="true">
      <span :class="tile.wordmark ? 'glim-connection-mark glim-connection-mark--wordmark' : 'glim-connection-mark'">
        <BrandMark v-if="tile.svg !== undefined" :svg="tile.svg" />
        <component :is="mark" v-else />
      </span>
    </span>
    <div class="glim-connection-main">
      <div class="glim-connection-head">
        <span class="glim-connection-name">{{ name }}</span>
        <span v-if="$slots.badges || badge" class="glim-connection-badges">
          <slot name="badges" />
          <Badge v-if="badge" :tone="badge.tone">{{ badge.label }}</Badge>
        </span>
        <slot name="control" />
      </div>
      <div class="glim-connection-foot">
        <div class="glim-connection-about">
          <p v-if="status" class="glim-connection-status">{{ status }}</p>
          <slot />
        </div>
        <span v-if="buttons.length > 0" class="glim-connection-actions">
          <Button
            v-for="b in buttons"
            :key="b.id"
            :label="b.label"
            :label-key="b.labelKey"
            :glyph="b.glyph"
            :tone="b.face.tone"
            :busy="b.busy"
            :title="b.title"
            :disabled="b.disabled"
            :compact="b.compact"
            :compact-below="NARROW"
            :class="{ 'glim-shake': b.face.shake }"
            :data-connection="b.id"
            v-bind="b.attrs"
            @click="b.onClick"
          />
        </span>
      </div>
    </div>
  </div>
</template>
