import { EncryptionCard } from "@glimstone/react";
import { demoCodes, demoCodesSignedOff, KEY_APP, KEY_TEXT } from "../encryptionData";

const signedOff = demoCodesSignedOff();

// The other states: no password, a password nobody has signed in with since,
// a key that lies open on this machine, and an app with its sign-in turned off.
export default function EncryptionCardStates() {
  return (
    <div className="signin-tile-demo">
      <EncryptionCard encryption={{ sealed: false, readable: false, codes: 0 }} onNewCodes={demoCodes} text={KEY_TEXT} app={KEY_APP} />
      <EncryptionCard encryption={{ sealed: false, readable: false, codes: 0 }} passwordSet onNewCodes={demoCodes} text={KEY_TEXT} app={KEY_APP} />
      <EncryptionCard encryption={{ sealed: true, readable: true, codes: 0 }} passwordSet onNewCodes={demoCodes} text={KEY_TEXT} app={KEY_APP} />
      <EncryptionCard encryption={{ sealed: true, readable: false, codes: 5 }} passwordSet signedOff onNewCodes={signedOff} text={KEY_TEXT} app={KEY_APP} />
    </div>
  );
}
