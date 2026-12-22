<script lang="ts">
  import { AppPasswordCard } from "@glimstone/svelte";
  import { demoPassword, KEY_APP, PASSWORD_TEXT } from "../encryptionData";

  // An app without a sign-in and without a password yet. The first one can be set,
  // changed and removed again.
  const store = demoPassword();
  let passwordSet = $state(false);
  const onPassword = async (current: string, next: string) => {
    const answer = await store(current, next);
    if (!answer) passwordSet = next !== "";
    return answer;
  };
</script>

<div class="signin-tile-demo">
  <AppPasswordCard {passwordSet} {onPassword} text={PASSWORD_TEXT} app={KEY_APP} />
</div>
