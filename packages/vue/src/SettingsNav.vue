<script setup lang="ts">
import { computed, useId } from "vue";
import { opensInApp, settingsNavView } from "@glimstone/core";
import { IconBack, IconForward } from "./glyphs";
import type { SettingsNavGroup } from "./settingsNavItem";

// The pages of a settings area as a light list in a column of its own, and the
// page beside it in the default slot. Below 36rem of its own width it becomes a
// phone's two steps: the groups with their rows, and a page with a back link to
// them.
const props = defineProps<{
  groups: SettingsNavGroup[];
  /** The page that is showing. Without one a phone shows the list itself. */
  modelValue: string | null;
  /** The area's name, such as "Settings": the list's accessible name and the
   *  back link's words. */
  label: string;
  /** Where the back link leads, the list's own address. Without one it is a button. */
  backHref?: string;
  /** Hears the page a row opens, and null from the back link. Without a
   *  listener a row with an href is a plain link for the app's router. */
  "onUpdate:modelValue"?: (id: string | null) => void;
}>();

const id = useId();
const view = computed(() => settingsNavView(props.groups, props.modelValue));

function open(e: MouseEvent, next: string | null, link: boolean) {
  const change = props["onUpdate:modelValue"];
  if (!change || (link && !opensInApp(e))) return;
  e.preventDefault();
  if (next !== props.modelValue) change(next);
}
</script>

<template>
  <div data-glim="SettingsNav" :data-root="view.root ? '' : undefined" class="glim-settings">
    <nav class="glim-settings-nav" :aria-label="label">
      <div v-for="(g, i) in view.groups" :key="g.title" class="glim-settings-group" role="group" :aria-labelledby="`${id}-${i}`">
        <div :id="`${id}-${i}`" class="glim-settings-group-title">{{ g.title }}</div>
        <component
          :is="row.item.href ? 'a' : 'button'"
          v-for="row in g.rows"
          :key="row.item.id"
          :href="row.item.href"
          :type="row.item.href ? undefined : 'button'"
          :class="row.className"
          :style="row.style"
          :aria-current="row.active ? 'page' : undefined"
          @click="open($event, row.item.id, !!row.item.href)"
        >
          <component :is="row.item.glyph" v-if="row.item.glyph" />
          <span class="glim-nav-label">{{ row.item.label }}</span>
          <span class="glim-settings-chevron" aria-hidden="true"><IconForward /></span>
        </component>
      </div>
    </nav>
    <div class="glim-settings-page">
      <component :is="backHref ? 'a' : 'button'" :href="backHref" :type="backHref ? undefined : 'button'" class="glim-settings-back" @click="open($event, null, !!backHref)">
        <IconBack />
        <span>{{ label }}</span>
      </component>
      <slot />
    </div>
  </div>
</template>
