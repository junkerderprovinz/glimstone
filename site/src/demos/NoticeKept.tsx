import { restoreNotices } from "@glimstone/core";
import { Button, Card, Notice, useDismissed } from "@glimstone/react";

export default function NoticeKept() {
  const [dismissed, setDismissed] = useDismissed("no-password");
  return (
    <div style={{ width: "100%", maxWidth: 480, paddingTop: 12 }}>
      <Card title="Sign-in">
        {!dismissed && (
          <Notice tone="warn" onDismiss={() => setDismissed(true)}>
            No sign-in password is set, so anyone on your network can open this page.
          </Notice>
        )}
        <div>
          <Button label="Show hidden notices again" labelKey={null} tone="subtle" disabled={!dismissed} onClick={restoreNotices} />
        </div>
      </Card>
    </div>
  );
}
