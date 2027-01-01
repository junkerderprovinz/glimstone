<script lang="ts">
  import { Button, Card, FieldRow, SignInCard, SignInSceneChoice } from "@glimstone/svelte";
  import { signInTextEn, type SignInScene } from "@glimstone/core";
  import { GLIMSTONE_MARK } from "../signInMark";
  import logo from "../../../.github/assets/logo.svg?url";

  // "letmein" signs in, and anything else is refused.
  let scene = $state<SignInScene>("paper");
  let inside = $state(false);

  async function signIn({ password }: { password: string }) {
    if (password !== "letmein") return { error: "That password is not right" };
    inside = true;
    return { ok: true };
  }
</script>

<div class="scene-demo">
  <Card title="Look">
    <FieldRow label="Sign-in screen">
      <SignInSceneChoice value={scene} onChange={(next) => (scene = next)} mark={GLIMSTONE_MARK} />
    </FieldRow>
  </Card>
  <div class="scene-demo-page">
    {#if inside}
      <div class="scene-demo-app">
        <Button label="Sign out" labelKey="signOut" onClick={() => (inside = false)} />
      </div>
    {:else}
      <SignInCard {scene} mark={GLIMSTONE_MARK} {logo} appName="GlimStone" text={signInTextEn} reset autoFocus={false} onSignIn={signIn} onAskCode={async () => ({ ok: true })} />
    {/if}
  </div>
</div>
