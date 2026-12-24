<script lang="ts">
  import { EncryptionCard, SignInTile, type SignInTileCard } from "@glimstone/svelte";
  import { demoCodes, KEY_APP, KEY_TEXT } from "../encryptionData";
  import { demoKit, demoTime, IDENTITY_PROVIDERS, TILE_TEXT } from "../signInData";

  const CARDS: SignInTileCard[] = ["password", "signIn", "sessions"];

  // The encryption under the sign-in card it belongs to, before the sessions.
  const api = demoKit();
</script>

<div class="signin-tile-demo">
  <SignInTile {api} text={TILE_TEXT} lang="en" app={KEY_APP} providers={IDENTITY_PROVIDERS} cards={CARDS} time={demoTime}>
    {#snippet belowSignIn()}
      <EncryptionCard encryption={{ sealed: true, readable: false, codes: 3 }} passwordSet onNewCodes={demoCodes} text={KEY_TEXT} app={KEY_APP} hueIndex={1} />
    {/snippet}
  </SignInTile>
</div>
