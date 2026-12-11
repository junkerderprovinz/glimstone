<script lang="ts" module>
  import type { LanguageOption, SelectWidth } from "@glimstone/core";

  export type { LanguageOption } from "@glimstone/core";

  export interface LanguagePickerProps {
    /** The language code in force. Bound with `bind:value`. */
    value?: string;
    onChange?: (language: string) => void;
    /** The languages the app speaks, every one of GlimStone's when left out. */
    languages?: readonly LanguageOption[];
    /** The field's name outside a FieldRow. Inside one the row gives it. */
    label?: string;
    hideLabel?: boolean;
    /** `hug` keeps the trigger as wide as the language it shows. */
    width?: SelectWidth;
    id?: string;
    listId?: string;
    disabled?: boolean;
    class?: string;
  }
</script>

<script lang="ts">
  import { LANGUAGES } from "@glimstone/core";
  import Select from "./Select.svelte";
  import { flagGlyph } from "./flagGlyph.js";
  import type { SelectOption } from "./selectParts.svelte.js";

  // The language row of an app's Look page, first on the tab. It shows the
  // language in force and has no Automatic entry: the app resolves the
  // browser's language before its first screen and binds the result.
  let { value = $bindable(), onChange, languages = LANGUAGES, class: className, ...rest }: LanguagePickerProps = $props();

  const options = $derived<SelectOption[]>(languages.map(({ flag, ...option }) => ({ ...option, glyph: flagGlyph(flag) })));
</script>

<Select
  data-glim="LanguagePicker"
  {...rest}
  class={className}
  {options}
  value={value ?? ""}
  onChange={(next) => {
    value = next;
    onChange?.(next);
  }}
/>
