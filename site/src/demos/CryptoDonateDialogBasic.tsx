import { useState } from "react";
import { CryptoDonateDialog } from "@glimstone/react";
import { CRYPTO_COINS, CRYPTO_TEXT } from "../cryptoData";

export default function CryptoDonateDialogBasic() {
  const [coin, setCoin] = useState(CRYPTO_COINS[0]!);
  const [network, setNetwork] = useState(coin.networks[0]!);
  return (
    <div style={{ position: "relative", transform: "translateZ(0)", height: "max(52rem, 100vh)", width: "min(100%, 34rem)", overflow: "hidden", borderRadius: 12 }}>
      <CryptoDonateDialog
        coins={CRYPTO_COINS}
        coin={coin}
        network={network}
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
