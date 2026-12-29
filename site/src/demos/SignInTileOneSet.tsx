import { useState } from "react";
import { EncryptionCard, SignInTile, type SignInTileCard } from "@glimstone/react";
import { demoCodes, KEY_APP, KEY_TEXT } from "../encryptionData";
import { demoKit, demoTime, IDENTITY_PROVIDERS, TILE_TEXT } from "../signInData";

const CARDS: SignInTileCard[] = ["password", "twoFactor"];

// One set of recovery codes: the encryption card keeps them, and each also signs in without the phone.
export default function SignInTileOneSet() {
  const [api] = useState(() => demoKit("oneSet"));
  return (
    <div className="signin-tile-demo">
      <SignInTile
        api={api}
        text={TILE_TEXT}
        lang="en"
        app={KEY_APP}
        providers={IDENTITY_PROVIDERS}
        cards={CARDS}
        time={demoTime}
        oneSetOfCodes
        belowSignIn={<EncryptionCard encryption={{ sealed: true, readable: false, codes: 3 }} passwordSet oneSetOfCodes onNewCodes={demoCodes} text={KEY_TEXT} app={KEY_APP} hueIndex={1} />}
      />
    </div>
  );
}
