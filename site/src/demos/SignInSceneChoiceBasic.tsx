import { useState } from "react";
import { Button, Card, FieldRow, SignInCard, SignInSceneChoice } from "@glimstone/react";
import { signInTextEn, type SignInScene } from "@glimstone/core";
import { GLIMSTONE_MARK } from "../signInMark";
import logo from "../../../.github/assets/logo.svg?url";

// "letmein" signs in, and anything else is refused.
export default function SignInSceneChoiceBasic() {
  const [scene, setScene] = useState<SignInScene>("paper");
  const [inside, setInside] = useState(false);

  async function signIn({ password }: { password: string }) {
    if (password !== "letmein") return { error: "That password is not right" };
    setInside(true);
    return { ok: true };
  }

  return (
    <div className="scene-demo">
      <Card title="Look">
        <FieldRow label="Sign-in screen">
          <SignInSceneChoice value={scene} onChange={setScene} mark={GLIMSTONE_MARK} />
        </FieldRow>
      </Card>
      <div className="scene-demo-page">
        {inside ? (
          <div className="scene-demo-app">
            <Button label="Sign out" labelKey="signOut" onClick={() => setInside(false)} />
          </div>
        ) : (
          <SignInCard scene={scene} mark={GLIMSTONE_MARK} logo={logo} appName="GlimStone" text={signInTextEn} reset autoFocus={false} onSignIn={signIn} onAskCode={async () => ({ ok: true })} />
        )}
      </div>
    </div>
  );
}
