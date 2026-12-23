<script lang="ts">
  import { EMPTY_ART } from "@glimstone/core";
  import { EncryptionCard, FieldRow, Toggle } from "@glimstone/svelte";
  import { demoCodes, KEY_APP, KEY_STATES, KEY_TEXT } from "../encryptionData";

  // A picture of the app's own on top, and a row of its own on the same subject.
  // Without a password the codes are gone and that row stays.
  let backups = $state(true);
</script>

<div class="signin-tile-demo">
  {#each KEY_STATES as encryption (encryption.sealed)}
    <EncryptionCard {encryption} passwordSet={encryption.sealed} onNewCodes={demoCodes} text={KEY_TEXT} app={KEY_APP}>
      {#snippet picture()}
        <span class="encryption-demo-picture" aria-hidden="true">{@html EMPTY_ART["signin-password-waiting"]}</span>
      {/snippet}
      <FieldRow label="Encrypt the backups">
        <Toggle bind:checked={backups} />
      </FieldRow>
    </EncryptionCard>
  {/each}
</div>
