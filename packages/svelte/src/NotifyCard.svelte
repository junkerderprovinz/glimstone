<script lang="ts" module>
  import type { Catalog, NotifyApi, NotifyCardLabelKeys, NotifyCardText, NotifyChoice, NotifyKind, ToastSeverity } from "@glimstone/core";

  export type { NotifyCardLabelKeys, NotifyCardText } from "@glimstone/core";

  export interface NotifyCardProps {
    /** Loads, saves and tests the channels in the kit's notify format. */
    api: NotifyApi;
    /** The card's words, `notifyCardText(lang)` or the app's own. */
    text: NotifyCardText;
    /** The app's name, for the sentences that say it. */
    app: string;
    /** The interface language, which sorts the picker. */
    lang: string;
    /** The notification catalog, `NOTIFY_PROVIDERS`. */
    providers: Catalog;
    /** The kinds the app sends to, every kind of the kit by default. */
    kinds?: readonly NotifyKind[];
    /** The event kinds the app sends, which each channel can choose among. */
    events?: readonly NotifyChoice[];
    /** The keys a Healthchecks channel can give a check of their own, such as a job. */
    checks?: readonly NotifyChoice[];
    /** Kinds that send nothing where the app runs, with the sentence that says why. */
    unavailable?: Partial<Record<NotifyKind, string>>;
    /** Puts what a change did, or why it failed, into the app's toasts. */
    notify?: (message: string, severity: ToastSeverity) => void;
    /** The card's rainbow position. */
    hueIndex?: number;
    labelKeys?: Partial<NotifyCardLabelKeys>;
  }
</script>

<script lang="ts">
  import { onDestroy, onMount, untrack, type Snippet } from "svelte";
  import { connectionTile, createNotifyCardFlow, fill, notifyGlyphKey, notifyRemoval, notifyRows, notifyTileButtons, showNotifyRefusal, NOTIFY_CARD_KEYS, NOTIFY_KINDS } from "@glimstone/core";
  import Badge from "./Badge.svelte";
  import BrandMark from "./BrandMark.svelte";
  import Button from "./Button.svelte";
  import Card from "./Card.svelte";
  import ConnectionRow from "./ConnectionRow.svelte";
  import EmptyState from "./EmptyState.svelte";
  import NotifyCardWindow from "./NotifyCardWindow.svelte";
  import Toggle from "./Toggle.svelte";
  import { useConfirm } from "./confirm.svelte.js";
  import { css } from "./style.js";
  import { glyphFor, IconCheck, IconPencil, IconTrash } from "./glyphs.js";

  // The settings card "Notifications" ("The notification card" in the design
  // language): the app's channels as tiles, each with its switch, its test, Edit
  // and Remove, and the catalog's picker to add one. The flow lives in the core
  // and talks to the app through three calls, so the card names no app or route.
  let { api, text, app, lang, providers, kinds = NOTIFY_KINDS, events = [], checks = [], unavailable = {}, notify, hueIndex, labelKeys }: NotifyCardProps = $props();

  const flow = createNotifyCardFlow(() => ({ api, text, app, lang, providers, kinds, events, checks, unavailable, notify }));
  let s = $state.raw(flow.state());
  onDestroy(flow.subscribe(() => (s = flow.state())));
  onMount(() => flow.start());
  const refusals = $derived(s.refusal?.count);
  $effect(() => {
    void refusals;
    return untrack(() => showNotifyRefusal(s.refusal));
  });
  const ask = useConfirm({
    get title() {
      return text.remove;
    },
    get cancel() {
      return text.cancel;
    },
    get confirm() {
      return text.remove;
    },
  });

  const keys = $derived<NotifyCardLabelKeys>({ ...NOTIFY_CARD_KEYS, ...labelKeys });
  const rows = $derived(notifyRows(s, { text, providers, unavailable }));
  const glyph = (kind: NotifyKind): Snippet => glyphFor(notifyGlyphKey(kind, keys))!;

  let leaving = $state.raw<NotifyKind>("webhook");
  const leavingTile = $derived(connectionTile(providers.entries.find((e) => e.id === leaving)?.mark));
  function remove(id: string) {
    const c = s.channels.find((x) => x.id === id);
    if (!c) return;
    leaving = c.kind;
    const q = notifyRemoval(text, c);
    void ask.confirm(q.message, { picture: logo, confirmLabel: q.confirm, confirmLabelKey: keys.remove }).then((yes) => {
      if (yes) void flow.remove(id);
    });
  }
</script>

{#snippet logo()}
  <span class={["glim-window-logo", leavingTile.wordmark && "glim-window-logo--wordmark"]} style={css(leavingTile.style)}>
    {#if leavingTile.svg}<BrandMark svg={leavingTile.svg} />{:else}{@render glyph(leaving)()}{/if}
  </span>
{/snippet}

<div data-glim="NotifyCard">
  <Card title={text.title} hint={text.hint} {hueIndex}>
    <div class="glim-notify-body">
      {#if s.loadFailed}
        <p class="glim-notify-said glim-notify-said--fail" role="alert">{text.notLoaded}</p>
      {/if}
      {#if rows.length > 0}
        <div class="glim-notify-tiles">
          {#each rows as row (row.id)}
            {#snippet idle()}<Badge tone="warn">{text.idle}</Badge>{/snippet}
            <ConnectionRow
              name={row.name}
              mark={row.mark ?? glyph(row.kind)}
              status={row.meta}
              badges={row.idle ? idle : undefined}
              {text}
              actions={notifyTileButtons(row.id, s, flow, { text, keys, glyphs: { test: IconCheck, edit: IconPencil, remove: IconTrash }, onRemove: remove })}
              data-notify-channel={row.id}
            >
              {#snippet control()}<Toggle bind:checked={() => row.enabled, (on) => void flow.setEnabled(row.id, on)} label={row.name} hideLabel data-notify={`switch-${row.id}`} />{/snippet}
            </ConnectionRow>
          {/each}
        </div>
      {:else if s.loaded}
        <EmptyState nested art="empty-notify" title={fill(text.empty, { app })} />
      {/if}
      <div class="glim-notify-foot">
        <Button label={text.add} labelKey={keys.add} disabled={!s.loaded} data-notify="add" onClick={flow.pick} />
      </div>
    </div>
  </Card>
  {#if s.window}
    <NotifyCardWindow {flow} flowState={s} {text} {app} {lang} {providers} {kinds} {events} {checks} {unavailable} {keys} {glyph} />
  {/if}
  <ask.confirmDialog />
</div>
