import { createSignal } from "solid-js";
import { CryptoDonateDialog } from "@glimstone/solid";
import { CRYPTO_COINS, CRYPTO_FRAME, CRYPTO_TEXT } from "../cryptoData";

export default function CryptoDonateDialogBasic() {
  const [coin, setCoin] = createSignal(CRYPTO_COINS[0]!);
  const [network, setNetwork] = createSignal(coin().networks[0]!);
  return (
    <div style={CRYPTO_FRAME}>
      <CryptoDonateDialog
        coins={CRYPTO_COINS}
        coin={coin()}
        network={network()}
        onPick={(c, n) => {
          setCoin(c);
          setNetwork(n);
        }}
        text={CRYPTO_TEXT}
        onCopy={() => {}}
        onClose={() => {}}
      />
    </div>
  );
}
