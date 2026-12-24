import { useState } from "react";
import { EncryptionCard, SignInTile, type SignInTileCard } from "@glimstone/react";
import { demoCodes, KEY_APP, KEY_TEXT } from "../encryptionData";
import { demoKit, demoTime, IDENTITY_PROVIDERS, TILE_TEXT } from "../signInData";

const CARDS: SignInTileCard[] = ["password", "signIn", "sessions"];

// The encryption under the sign-in card it belongs to, before the sessions.
export default function SignInTileEncryption() {
  const [api] = useState(() => demoKit());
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
        belowSignIn={<EncryptionCard encryption={{ sealed: true, readable: false, codes: 3 }} passwordSet onNewCodes={demoCodes} text={KEY_TEXT} app={KEY_APP} hueIndex={1} />}
      />
    </div>
  );
}
