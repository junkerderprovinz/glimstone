import { createSignal } from "solid-js";
import { Fortress, FortressPairing } from "@glimstone/solid";
import { fortressTextEn } from "@glimstone/core";
import { APPS, HOME, household, PERMISSIONS } from "../fortressData";

// An app that pairing put in the fortress: it steps out on the pairing card and
// comes back there or in the Instances tab, without the phrase.
export default function FortressStepOutDemo() {
  const [out, setOut] = createSignal(false);
  const answers = household(() => {}, () => PERMISSIONS, () => {});
  const step = (next: boolean) => async () => {
    await new Promise((done) => setTimeout(done, 300));
    setOut(next);
    return { ok: true };
  };
  return (
    <div class="fortress-demo">
      <FortressPairing text={fortressTextEn} lang="en" app={HOME} steppedOut={out()} onStepOut={step(true)} onRejoin={step(false)} />
      <Fortress
        text={fortressTextEn}
        lang="en"
        app={HOME}
        joined={!out()}
        steppedOut={out()}
        apps={APPS}
        permissions={PERMISSIONS}
        onPermission={answers.onPermission}
        onJoin={answers.onJoin}
        onRejoin={step(false)}
      />
    </div>
  );
}
