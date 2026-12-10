import { Show } from "solid-js";
import { restoreNotices } from "@glimstone/core";
import { Button, Card, Notice, useDismissed } from "@glimstone/solid";

export default function NoticeKept() {
  const [dismissed, setDismissed] = useDismissed("no-password");
  return (
    <div style={{ width: "100%", "max-width": "480px", "padding-top": "12px" }}>
      <Card title="Sign-in">
        <Show when={!dismissed()}>
          <Notice tone="warn" onDismiss={() => setDismissed(true)}>
            No sign-in password is set, so anyone on your network can open this page.
          </Notice>
        </Show>
        <div>
          <Button label="Show hidden notices again" labelKey={null} tone="subtle" disabled={!dismissed()} onClick={restoreNotices} />
        </div>
      </Card>
    </div>
  );
}
