import { createSignal, For } from "solid-js";
import { EMPTY_ART } from "@glimstone/core";
import { EncryptionCard, FieldRow, Toggle } from "@glimstone/solid";
import { demoCodes, KEY_APP, KEY_STATES, KEY_TEXT } from "../encryptionData";

// A picture of the app's own on top, and a row of its own on the same subject.
// Without a password the codes are gone and that row stays.
export default function EncryptionCardPicture() {
  const [backups, setBackups] = createSignal(true);
  return (
    <div class="signin-tile-demo">
      <For each={KEY_STATES}>
        {(encryption) => (
          <EncryptionCard
            encryption={encryption}
            passwordSet={encryption.sealed}
            onNewCodes={demoCodes}
            text={KEY_TEXT}
            app={KEY_APP}
            picture={<span class="encryption-demo-picture" aria-hidden="true" innerHTML={EMPTY_ART["signin-password-waiting"]} />}
          >
            <FieldRow label="Encrypt the backups">
              <Toggle checked={backups()} onChange={setBackups} />
            </FieldRow>
          </EncryptionCard>
        )}
      </For>
    </div>
  );
}
