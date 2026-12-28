import { useState } from "react";
import { SignInCard } from "@glimstone/react";
import { signInTextEn } from "@glimstone/core";
import logo from "../../../.github/assets/logo.svg?url";

// The page behind an invitation, where the person chooses a first password.
export default function SignInCardInvite() {
  const [said, setSaid] = useState("Nothing yet");

  return (
    <div className="signin-demo">
      <SignInCard
        logo={logo}
        appName="GlimStone"
        text={{ ...signInTextEn, signIn: "Set password" }}
        labelKeys={{ signIn: "setPassword" }}
        note="Sam invited you. Choose a password to come in."
        newPassword
        autoFocus={false}
        idPrefix="invite"
        onSignIn={async ({ password }) => {
          setSaid(`Welcome, your password has ${password.length} characters`);
          return { ok: true };
        }}
      />
      <output data-hook="said">{said}</output>
    </div>
  );
}
