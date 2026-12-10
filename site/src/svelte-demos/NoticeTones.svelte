<script lang="ts">
  import { Button, Card, Notice } from "@glimstone/svelte";

  let gone = $state<string[]>([]);
  const shown = (key: string) => !gone.includes(key);
  const dismiss = (key: string) => () => (gone = [...gone, key]);
</script>

{#snippet setPassword()}<Button label="Set a password" labelKey={null} tone="subtle" />{/snippet}
{#snippet testAgain()}<Button label="Test again" labelKey={null} tone="subtle" />{/snippet}

<div style="width: 100%; max-width: 480px; padding-top: 12px">
  <Card title="Web access">
    {#if shown("password")}
      <Notice tone="warn" action={setPassword} onDismiss={dismiss("password")}>No sign-in password is set, so anyone on your network can open this page.</Notice>
    {/if}
    {#if shown("token")}
      <Notice onDismiss={dismiss("token")}>A new token is shown only once, so copy it before you leave this page.</Notice>
    {/if}
    {#if shown("certificate")}
      <Notice tone="ok" onDismiss={dismiss("certificate")}>The certificate was renewed and is good for another 90 days.</Notice>
    {/if}
    {#if shown("reach")}
      <Notice tone="fail" action={testAgain} onDismiss={dismiss("reach")}>The last test could not reach this address from outside your network.</Notice>
    {/if}
    {#if gone.length > 0}
      <div>
        <Button label="Show hidden notices again" labelKey={null} tone="subtle" onClick={() => (gone = [])} />
      </div>
    {/if}
  </Card>
</div>
