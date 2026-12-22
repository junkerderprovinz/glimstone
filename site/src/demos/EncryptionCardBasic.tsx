import { useState } from "react";
import { EncryptionCard } from "@glimstone/react";
import { demoCodes, KEY_APP, KEY_TEXT } from "../encryptionData";

// Everything is encrypted, and four recovery codes are left. Making new ones
// asks for a second press, since the old ones stop working.
export default function EncryptionCardBasic() {
  const [codes, setCodes] = useState(4);
  const [said, setSaid] = useState("Nothing yet");
  const make = () =>
    demoCodes().then((made) => {
      setCodes(made.length);
      return made;
    });
  return (
    <div className="signin-tile-demo">
      <EncryptionCard
        encryption={{ sealed: true, readable: false, codes }}
        passwordSet
        onNewCodes={make}
        onDownload={(name) => setSaid(`Saved ${name}`)}
        notify={setSaid}
        text={KEY_TEXT}
        app={KEY_APP}
      />
      <output data-hook="said">{said}</output>
    </div>
  );
}
