import { useState } from "react";
import { SignInReauthWindow, SignInTile, type SignInTileCard } from "@glimstone/react";
import { signInReauthTextEn } from "@glimstone/core";
import { demoKit, demoTime, IDENTITY_PROVIDERS, TILE_TEXT } from "../signInData";

const CARDS: SignInTileCard[] = ["password", "signIn", "passkeys"];

// The switch that turns the sign-in off, in a tile of the password, the switch
// and the passkeys. Turning it off asks for the password and leaves the
// password beside it.
export default function SignInTileSwitch() {
  const [api] = useState(() => demoKit());
  const [said, setSaid] = useState("Nothing yet");
  return (
    <div className="signin-tile-demo">
      <SignInTile api={api} text={TILE_TEXT} lang="en" app="Bravo" providers={IDENTITY_PROVIDERS} cards={CARDS} time={demoTime} notify={setSaid} />
      <SignInReauthWindow api={api} text={signInReauthTextEn} />
      <output data-hook="said">{said}</output>
    </div>
  );
}
