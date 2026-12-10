<script lang="ts">
  import { restoreNotices } from "@glimstone/core";
  import { Button, Card, Notice, useDismissed } from "@glimstone/svelte";

  const dismissed = useDismissed("no-password");
</script>

<div style="width: 100%; max-width: 480px; padding-top: 12px">
  <Card title="Sign-in">
    {#if !dismissed.current}
      <Notice tone="warn" onDismiss={() => (dismissed.current = true)}>No sign-in password is set, so anyone on your network can open this page.</Notice>
    {/if}
    <div>
      <Button label="Show hidden notices again" labelKey={null} tone="subtle" disabled={!dismissed.current} onClick={restoreNotices} />
    </div>
  </Card>
</div>
