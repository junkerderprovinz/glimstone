import { createSignal } from "solid-js";
import { Button, ConnectionRow, CopyField, FieldRow, SignInReauthWindow, SignInTile, Toggle, type SignInTileCard } from "@glimstone/solid";
import { signInReauthTextEn } from "@glimstone/core";
import { CONNECTION_TEXT } from "../connectionData";
import { Glyph } from "../solid/glyph";
import { DEMO_ADDRESS, demoKit, demoTime, IDENTITY_PROVIDERS, TILE_TEXT, UNLOCK } from "../signInData";

const CARDS: SignInTileCard[] = ["password", "signIn", "passkeys"];

// The switch that turns the sign-in off, beside the password and the passkeys,
// with a way in of the app's own after them and a row of the app's own under
// it. Turning it off asks for the password and leaves the password, the
// switch and that row.
export default function SignInTileSwitch() {
  const api = demoKit();
  const [said, setSaid] = createSignal("Nothing yet");
  const [unlock, setUnlock] = createSignal(true);
  return (
    <div class="signin-tile-demo">
      <SignInTile api={api} text={TILE_TEXT} lang="en" app="Bravo" providers={IDENTITY_PROVIDERS} cards={CARDS} time={demoTime} notify={setSaid}
        ways={
          <ConnectionRow
            name={UNLOCK.name}
            mark={<Glyph name={UNLOCK.glyph} />}
            status={UNLOCK.status}
            text={CONNECTION_TEXT}
            control={<Toggle checked={unlock()} onChange={setUnlock} label={UNLOCK.name} hideLabel />}
          />
        }
        addWays={<Button label={UNLOCK.add} labelKey={null} glyph={<Glyph name={UNLOCK.glyph} />} disabled title={TILE_TEXT.needsPassword.title} />}
      >
        <FieldRow label="Address">
          <CopyField value={DEMO_ADDRESS} />
        </FieldRow>
      </SignInTile>
      <SignInReauthWindow api={api} text={signInReauthTextEn} />
      <output data-hook="said">{said()}</output>
    </div>
  );
}
