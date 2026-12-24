import { useState } from "react";
import { EMPTY_ART } from "@glimstone/core";
import { EncryptionCard, FieldRow, Toggle } from "@glimstone/react";
import { demoCodes, KEY_APP, KEY_STATES, KEY_TEXT } from "../encryptionData";

// A picture of the app's own on top, and a row of its own on the same subject.
// Without a password the codes are gone and that row stays.
export default function EncryptionCardPicture() {
  const [backups, setBackups] = useState(true);
  return (
    <div className="signin-tile-demo">
      {KEY_STATES.map((encryption) => (
        <EncryptionCard
          key={String(encryption.sealed)}
          encryption={encryption}
          passwordSet={encryption.sealed}
          onNewCodes={demoCodes}
          text={KEY_TEXT}
          app={KEY_APP}
          picture={<span className="encryption-demo-picture" aria-hidden="true" dangerouslySetInnerHTML={{ __html: EMPTY_ART["signin-password-waiting"] }} />}
        >
          <FieldRow label="Encrypt the backups">
            <Toggle checked={backups} onChange={setBackups} />
          </FieldRow>
        </EncryptionCard>
      ))}
    </div>
  );
}
