<script lang="ts">
  import { EncryptionCard } from "@glimstone/svelte";
  import { demoCodes, KEY_APP, KEY_TEXT } from "../encryptionData";

  // Everything is encrypted, and four recovery codes are left. Making new ones
  // asks for a second press, since the old ones stop working.
  let codes = $state(4);
  let said = $state("Nothing yet");
  const make = () =>
    demoCodes().then((made) => {
      codes = made.length;
      return made;
    });
</script>

<div class="signin-tile-demo">
  <EncryptionCard
    encryption={{ sealed: true, readable: false, codes }}
    passwordSet
    onNewCodes={make}
    onDownload={(name) => (said = `Saved ${name}`)}
    notify={(m) => (said = m)}
    text={KEY_TEXT}
    app={KEY_APP}
  />
  <output data-hook="said">{said}</output>
</div>
