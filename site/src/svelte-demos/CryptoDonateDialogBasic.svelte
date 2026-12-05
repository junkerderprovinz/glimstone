<script lang="ts">
  import { CryptoDonateDialog } from "@glimstone/svelte";
  import { CRYPTO_COINS, CRYPTO_FRAME, CRYPTO_TEXT } from "../cryptoData";

  let coin = $state(CRYPTO_COINS[0]!);
  let network = $state(CRYPTO_COINS[0]!.networks[0]!);
</script>

<div style={CRYPTO_FRAME}>
  <CryptoDonateDialog
    coins={CRYPTO_COINS}
    {coin}
    {network}
    onPick={(c, n) => {
      coin = c;
      network = n;
    }}
    text={CRYPTO_TEXT}
    onCopy={() => {}}
    onClose={() => {}}
  />
</div>
