<script lang="ts" module>
  import type { ConflictSide, ConflictSidesLabelKeys, ConflictSidesText, ConflictVersion } from "@glimstone/core";

  export type { ConflictSide, ConflictSidesLabelKeys, ConflictSidesText, ConflictVersion } from "@glimstone/core";

  export interface ConflictSidesProps {
    left: ConflictVersion;
    right: ConflictVersion;
    /** Called with the side to keep, or "both". */
    onKeep: (keep: ConflictSide | "both") => void;
    /** While the app carries out a choice: the buttons spin and take no press. */
    busy?: boolean;
    /** While another choice is under way elsewhere, so two cannot race. */
    disabled?: boolean;
    /** The words, `componentText(lang).conflictSides` or the app's own. */
    text: ConflictSidesText;
    /** The interface language, which writes the sizes and the dates. */
    lang: string;
    labelKeys?: Partial<ConflictSidesLabelKeys>;
  }
</script>

<script lang="ts">
  import { conflictSize, conflictView, fill, CONFLICT_SIDES_KEYS } from "@glimstone/core";
  import Badge from "./Badge.svelte";
  import Button from "./Button.svelte";

  // The two versions of a file in conflict ("The conflict sides" in the design
  // language): each side's values with its own Keep, the newer side lit, what
  // differs marked, and Keep both files centred under the two. The app names
  // the file above it and carries out the choice.
  let { left, right, onKeep, busy = false, disabled = false, text, lang, labelKeys }: ConflictSidesProps = $props();

  const id = $props.id();
  const keys = $derived<ConflictSidesLabelKeys>({ ...CONFLICT_SIDES_KEYS, ...labelKeys });
  const view = $derived(conflictView(left, right));
  const dated = $derived(new Intl.DateTimeFormat(lang, { dateStyle: "full", timeStyle: "short" }));
  const sides = $derived(([["left", left], ["right", right]] as const).map(([side, v]) => ({ side, v, name: text[side] })));
</script>

<div data-glim="ConflictSides" class="glim-conflict">
  <div class="glim-conflict-sides">
    {#each sides as { side, v, name } (side)}
      <section
        data-side={side}
        aria-labelledby="{id}-{side}"
        class={view.newer === side ? "glim-conflict-side glim-conflict-side--newer" : "glim-conflict-side"}
      >
        <div class="glim-conflict-holds">
          <div class="glim-conflict-head">
            <span id="{id}-{side}" class="glim-eyebrow">{name}</span>
            {#if v.place || view.newer === side}
              <div class="glim-conflict-place-row">
                {#if v.place}
                  <span dir="ltr" class="glim-conflict-place">{v.place}</span>
                {/if}
                {#if view.newer === side}
                  <Badge tone="ok">{text.newer}</Badge>
                {/if}
              </div>
            {/if}
          </div>
          <dl class="glim-conflict-values">
            <dt>{text.size}</dt>
            <dd>
              {#if view.differs.size}
                <mark class="glim-conflict-differs"><span class="glim-num">{conflictSize(v, text, lang).text}</span></mark>
              {:else}
                {@const size = conflictSize(v, text, lang)}
                <span class={size.known ? "glim-num" : "glim-conflict-unknown"}>{size.text}</span>
              {/if}
            </dd>
            <dt>{text.changed}</dt>
            <dd>
              {#if view.differs.changed}
                <mark class="glim-conflict-differs">{dated.format(v.modified)}</mark>
              {:else}
                {dated.format(v.modified)}
              {/if}
            </dd>
            <dt>{text.namedNow}</dt>
            <dd dir="ltr" class="glim-conflict-name">{v.name}</dd>
          </dl>
        </div>
        <Button
          label={text.keep}
          labelKey={keys[side]}
          title={fill(text.keepSide, { side: v.place ?? name })}
          tone={view.newer === side ? "accent" : "neutral"}
          {busy}
          disabled={busy || disabled}
          class="glim-conflict-keep"
          onClick={() => onKeep(side)}
        />
      </section>
    {/each}
  </div>
  <div class="glim-conflict-both">
    <span class="glim-conflict-trash">{text.otherToTrash}</span>
    <Button label={text.keepBoth} labelKey={keys.both} {busy} disabled={busy || disabled} onClick={() => onKeep("both")} />
  </div>
</div>
