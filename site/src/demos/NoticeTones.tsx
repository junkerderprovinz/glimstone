import { useState } from "react";
import { Button, Card, Notice } from "@glimstone/react";

export default function NoticeTones() {
  const [gone, setGone] = useState<string[]>([]);
  const shown = (key: string) => !gone.includes(key);
  const dismiss = (key: string) => () => setGone([...gone, key]);
  return (
    <div style={{ width: "100%", maxWidth: 480, paddingTop: 12 }}>
      <Card title="Web access">
        {shown("password") && (
          <Notice tone="warn" action={<Button label="Set a password" labelKey={null} tone="subtle" />} onDismiss={dismiss("password")}>
            No sign-in password is set, so anyone on your network can open this page.
          </Notice>
        )}
        {shown("token") && (
          <Notice onDismiss={dismiss("token")}>A new token is shown only once, so copy it before you leave this page.</Notice>
        )}
        {shown("certificate") && (
          <Notice tone="ok" onDismiss={dismiss("certificate")}>The certificate was renewed and is good for another 90 days.</Notice>
        )}
        {shown("reach") && (
          <Notice tone="fail" action={<Button label="Test again" labelKey={null} tone="subtle" />} onDismiss={dismiss("reach")}>
            The last test could not reach this address from outside your network.
          </Notice>
        )}
        {gone.length > 0 && (
          <div>
            <Button label="Show hidden notices again" labelKey={null} tone="subtle" onClick={() => setGone([])} />
          </div>
        )}
      </Card>
    </div>
  );
}
