<script lang="ts" module>
  import type { RegionText } from "@glimstone/core";

  export type { RegionText } from "@glimstone/core";

  export interface RegionPickerProps {
    /** A country code, or empty to follow the browser. Bound with `bind:value`. */
    value?: string;
    onChange?: (region: string) => void;
    /** The app's own locale for its language, such as `en-GB`. The names, their order and the automatic choice follow it. */
    lang: string;
    /** The field's name outside a FieldRow, such as `text.label`. Inside one the row gives it. */
    label?: string;
    hideLabel?: boolean;
    text?: RegionText;
    /** The browser's language tags in place of navigator.languages, for a preview or a test. */
    wanted?: readonly string[];
    id?: string;
    listId?: string;
    disabled?: boolean;
    class?: string;
  }
</script>

<script lang="ts">
  import { createRawSnippet } from "svelte";
  import { REGION_TEXT, regionFlag, regionOptions } from "@glimstone/core";
  import Select from "./Select.svelte";
  import type { SelectOption } from "./selectParts.svelte.js";

  // The region row of an app's Look page: the country whose dates and numbers
  // the app writes. The automatic choice names the country it found, so the
  // field says what is in force even before anyone picks. Each flag is its
  // emoji until the app loads @glimstone/core/flags.css, which draws it.
  let { value = $bindable(), onChange, lang, text = REGION_TEXT, wanted, class: className, ...rest }: RegionPickerProps = $props();

  const options = $derived<SelectOption[]>(
    regionOptions(lang, text.auto, wanted).map(({ flag, ...option }) => {
      if (!flag) return option;
      const { flag: code, text: emoji } = regionFlag(flag);
      return { ...option, glyph: createRawSnippet(() => ({ render: () => `<span class="glim-flag" data-flag="${code}" aria-hidden="true">${emoji}</span>` })) };
    }),
  );
</script>

<Select
  data-glim="RegionPicker"
  {...rest}
  class={className}
  {options}
  value={value ?? ""}
  onChange={(next) => {
    value = next;
    onChange?.(next);
  }}
/>
