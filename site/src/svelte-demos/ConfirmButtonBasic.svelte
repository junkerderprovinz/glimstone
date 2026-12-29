<script lang="ts">
  import { Button, ConfirmButton } from "@glimstone/svelte";

  let gone = $state<string[]>([]);
  let asking = $state(false);
  const done = (what: string) => (gone = [...gone, what]);
  const back = (what: string) => (gone = gone.filter((x) => x !== what));
  const row = "display: flex; align-items: center; justify-content: space-between; gap: 16px";
  const wipe = () => new Promise((r) => setTimeout(r, 900));
</script>

<div style="display: grid; gap: 16px; width: 460px">
  {#if gone.includes("location")}
    <div style={row}>
      <span role="note">The location is removed.</span>
      <Button label="Bring it back" labelKey={null} variant="icon" onClick={() => back("location")} />
    </div>
  {:else}
    <div style={row}>
      <span>Hetzner storage box</span>
      <ConfirmButton label="Remove location" labelKey="delete" verb="remove" question="Really remove the location?" onConfirm={() => done("location")} />
    </div>
  {/if}
  {#if gone.includes("container")}
    <div style={row}>
      <span role="note">The container is deleted.</span>
      <Button label="Bring it back" labelKey={null} variant="icon" onClick={() => back("container")} />
    </div>
  {:else}
    <div style={row}>
      <span>Container nginx-proxy</span>
      <ConfirmButton label="Delete container" labelKey="delete" aria-label="Delete container nginx-proxy" data-row="nginx-proxy" variant="icon" compact onConfirm={() => done("container")} />
    </div>
  {/if}
  {#if gone.includes("disk")}
    <div style={row}>
      <span role="note">The disk is wiped.</span>
      <Button label="Bring it back" labelKey={null} variant="icon" onClick={() => back("disk")} />
    </div>
  {:else}
    <div style={row}>
      <span>{asking ? "Everything on /dev/sdb is lost for good" : "Disk /dev/sdb, 2 TB"}</span>
      <ConfirmButton label="Wipe disk" labelKey="delete" verb="wipe" onArm={(armed) => (asking = armed)} onConfirm={() => wipe().then(() => done("disk"))} />
    </div>
  {/if}
  {#if gone.includes("settings")}
    <div style={row}>
      <span role="note">Monday's settings are back.</span>
      <Button label="Bring it back" labelKey={null} variant="icon" onClick={() => back("settings")} />
    </div>
  {:else}
    <div style={row}>
      <span>Settings</span>
      <ConfirmButton label="Go back to Monday's settings" labelKey="overwrite" question="Really?" onConfirm={() => done("settings")} />
    </div>
  {/if}
</div>
