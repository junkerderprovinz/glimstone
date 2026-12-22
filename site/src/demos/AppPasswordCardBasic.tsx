import { useState } from "react";
import { AppPasswordCard } from "@glimstone/react";
import { demoPassword, KEY_APP, PASSWORD_TEXT } from "../encryptionData";

// An app without a sign-in and without a password yet. The first one can be set,
// changed and removed again.
export default function AppPasswordCardBasic() {
  const [store] = useState(demoPassword);
  const [passwordSet, setPasswordSet] = useState(false);
  return (
    <div className="signin-tile-demo">
      <AppPasswordCard
        passwordSet={passwordSet}
        onPassword={async (current, next) => {
          const answer = await store(current, next);
          if (!answer) setPasswordSet(next !== "");
          return answer;
        }}
        text={PASSWORD_TEXT}
        app={KEY_APP}
      />
    </div>
  );
}
