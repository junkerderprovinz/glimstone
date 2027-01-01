import { createSignal, Show } from "solid-js";
import { Button, Card, FieldRow, SignInCard, SignInSceneChoice } from "@glimstone/solid";
import { signInTextEn, type SignInScene } from "@glimstone/core";
import { GLIMSTONE_MARK } from "../signInMark";
import logo from "../../../.github/assets/logo.svg?url";

// "letmein" signs in, and anything else is refused.
export default function SignInSceneChoiceBasic() {
  const [scene, setScene] = createSignal<SignInScene>("paper");
  const [inside, setInside] = createSignal(false);

  async function signIn({ password }: { password: string }) {
    if (password !== "letmein") return { error: "That password is not right" };
    setInside(true);
    return { ok: true };
  }

  return (
    <div class="scene-demo">
      <Card title="Look">
        <FieldRow label="Sign-in screen">
          <SignInSceneChoice value={scene()} onChange={setScene} mark={GLIMSTONE_MARK} />
        </FieldRow>
      </Card>
      <div class="scene-demo-page">
        <Show
          when={inside()}
          fallback={<SignInCard scene={scene()} mark={GLIMSTONE_MARK} logo={logo} appName="GlimStone" text={signInTextEn} reset autoFocus={false} onSignIn={signIn} onAskCode={async () => ({ ok: true })} />}
        >
          <div class="scene-demo-app">
            <Button label="Sign out" labelKey="signOut" onClick={() => setInside(false)} />
          </div>
        </Show>
      </div>
    </div>
  );
}
