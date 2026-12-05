<script lang="ts">
  import { dropRows, groupRows, moveRows, reorderList, type ListGroupPlace } from "@glimstone/core";
  import { HueChoice, ListGroupHead, ListRow, Window, type ListRowAction, type ListRowMenu, type WindowAction } from "@glimstone/svelte";
  import { glyph } from "../svelte/glyph";
  import { FOLDED, LIST_GROUPS, LIST_ITEMS, groupName, type DemoGroup, type DemoItem } from "../listGroupData";

  const folder = glyph("IconFolder");
  const play = glyph("IconPlay");
  const pencil = glyph("IconPencil");
  const trash = glyph("IconTrash");
  const look = glyph("IconTabLook");
  const CLOSE: WindowAction[] = [{ label: "Close", labelKey: "common.close", glyph: glyph("IconClose"), primary: true, wayOut: true }];
  let items = $state<DemoItem[]>(LIST_ITEMS);
  let groups = $state<DemoGroup[]>(LIST_GROUPS);
  let folded = $state<ReadonlySet<string>>(new Set(FOLDED));
  let said = $state("");
  let colouring = $state<string>();
  let list: HTMLUListElement;
  const rows = $derived(groupRows(items, groups, folded, { loose: true }));

  const place = (places: ListGroupPlace[]) => (items = places.map((p): DemoItem => ({ ...items.find((i) => i.id === p.id)!, group: p.group || undefined })));
  function fold(id: string, to: boolean) {
    const next = new Set(folded);
    if (to) next.add(id);
    else next.delete(id);
    folded = next;
  }

  $effect(() => {
    const ul = list;
    return reorderList(ul, {
      items: () => [...ul.children] as HTMLElement[],
      hold: true,
      takes: (held, over) => rows[held]?.kind === "item" && rows[over]?.kind === "head",
      onMove: (from, to) => {
        const next = moveRows(rows, from, to, items, groups, folded);
        place(next.places);
        groups = next.groups;
      },
      onDrop: (from, into) => {
        const item = rows[from];
        const head = rows[into];
        place(dropRows(rows, from, into, items, groups, folded));
        if (item?.kind === "item" && head?.kind === "head") said = `${item.id} into ${head.group ? groupName(head.group) : "Jobs"}`;
      },
      onRest: (over) => {
        const head = rows[over];
        if (head?.kind === "head") fold(head.group, false);
      },
    });
  });

  const run = (name: string): ListRowAction => ({ label: "Run group", labelKey: "run", glyph: play, onClick: () => (said = `Run ${name}`) });
  const menu = (id: string, name: string): ListRowMenu => ({
    label: "More",
    items: [
      { label: "Colour", glyph: look, onSelect: () => (colouring = id) },
      { label: "Rename", glyph: pencil, onSelect: () => (said = `Rename ${name}`) },
      { label: "Delete group", glyph: trash, onSelect: () => (said = `Delete ${name}`) },
    ],
  });
</script>

<div style="display: grid; gap: 12px; width: 100%; max-width: 560px">
  <ul bind:this={list} class="glim-list-groups">
    {#each rows as row (row.kind === "item" ? row.id : `group:${row.group}`)}
      {#if row.kind === "item"}
        <li><ListRow name={row.id} tile={folder} /></li>
      {:else if !row.group}
        <ListGroupHead name="Jobs" items={items.filter((i) => !i.group).map((i) => i.state)} />
      {:else}
        {@const group = groups.find((g) => g.id === row.group)!}
        <ListGroupHead
          name={group.name}
          items={items.filter((i) => i.group === group.id).map((i) => i.state)}
          folded={folded.has(group.id)}
          onFold={(to) => {
            fold(group.id, to);
            said = `${group.name} ${to ? "folded" : "open"}`;
          }}
          hue={group.hue}
          action={run(group.name)}
          menu={menu(group.id, group.name)}
        />
      {/if}
    {/each}
  </ul>
  {#if colouring}
    {@const id = colouring}
    <Window title={`Colour of ${groupName(id)}`} text={{ cancel: "Cancel", close: "Close" }} actions={CLOSE} onClose={() => (colouring = undefined)}>
      <HueChoice label="Colour" value={groups.find((g) => g.id === id)?.hue} onChange={(hue) => (groups = groups.map((g) => (g.id === id ? { ...g, hue } : g)))} />
    </Window>
  {/if}
  <p data-hook="said" style="margin: 0; min-height: 1.25rem; color: var(--stone-text-sub)">{said}</p>
</div>
