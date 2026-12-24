import { useState } from "react";
import { CopyField, FieldRow, SignInReauthWindow, SignInTile, type SignInTileCard } from "@glimstone/react";
import { signInReauthTextEn } from "@glimstone/core";
import { DEMO_ADDRESS, demoKit, demoTime, IDENTITY_PROVIDERS, TILE_TEXT } from "../signInData";

const CARDS: SignInTileCard[] = ["password", "signIn", "passkeys"];

// The switch that turns the sign-in off, beside the password and the passkeys,
// with a row of the app's own under it. Turning it off asks for the password
// and leaves the password, the switch and that row.
export default function SignInTileSwitch() {
  const [api] = useState(() => demoKit());
  const [said, setSaid] = useState("Nothing yet");
  return (
    <div className="signin-tile-demo">
      <SignInTile api={api} text={TILE_TEXT} lang="en" app="Bravo" providers={IDENTITY_PROVIDERS} cards={CARDS} time={demoTime} notify={setSaid}>
        <FieldRow label="Address">
          <CopyField value={DEMO_ADDRESS} />
        </FieldRow>
      </SignInTile>
      <SignInReauthWindow api={api} text={signInReauthTextEn} />
      <output data-hook="said">{said}</output>
    </div>
  );
}
