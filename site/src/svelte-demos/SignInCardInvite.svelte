<script lang="ts">
  import { SignInCard } from "@glimstone/svelte";
  import { signInTextEn } from "@glimstone/core";
  import logo from "../../../.github/assets/logo.svg?url";

  // The page behind an invitation, where the person chooses a first password.
  let said = $state("Nothing yet");
</script>

<div class="signin-demo">
  <SignInCard
    {logo}
    appName="GlimStone"
    text={{ ...signInTextEn, signIn: "Set password" }}
    labelKeys={{ signIn: "setPassword" }}
    note="Sam invited you. Choose a password to come in."
    newPassword
    autoFocus={false}
    idPrefix="svelte-invite"
    onSignIn={async ({ password }) => {
      said = `Welcome, your password has ${password.length} characters`;
      return { ok: true };
    }}
  />
  <output data-hook="said">{said}</output>
</div>
