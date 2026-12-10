import { createSignal, Show } from "solid-js";
import { Button, Card, Notice } from "@glimstone/solid";

export default function NoticeTones() {
  const [gone, setGone] = createSignal<string[]>([]);
  const shown = (key: string) => !gone().includes(key);
  const dismiss = (key: string) => () => setGone([...gone(), key]);
  return (
    <div style={{ width: "100%", "max-width": "480px", "padding-top": "12px" }}>
      <Card title="Web access">
        <Show when={shown("password")}>
          <Notice tone="warn" action={<Button label="Set a password" labelKey={null} tone="subtle" />} onDismiss={dismiss("password")}>
            No sign-in password is set, so anyone on your network can open this page.
          </Notice>
        </Show>
        <Show when={shown("token")}>
          <Notice onDismiss={dismiss("token")}>A new token is shown only once, so copy it before you leave this page.</Notice>
        </Show>
        <Show when={shown("certificate")}>
          <Notice tone="ok" onDismiss={dismiss("certificate")}>The certificate was renewed and is good for another 90 days.</Notice>
        </Show>
        <Show when={shown("reach")}>
          <Notice tone="fail" action={<Button label="Test again" labelKey={null} tone="subtle" />} onDismiss={dismiss("reach")}>
            The last test could not reach this address from outside your network.
          </Notice>
        </Show>
        <Show when={gone().length > 0}>
          <div>
            <Button label="Show hidden notices again" labelKey={null} tone="subtle" onClick={() => setGone([])} />
          </div>
        </Show>
      </Card>
    </div>
  );
}
