import { useState } from "react";
import { Badge, Button, Card, Fortress, FortressPairing, FortressPhraseRow, FortressSwitchRow, InstanceCard } from "@glimstone/react";
import { fortressTextEn, memberName } from "@glimstone/core";
import { APPS, HOME, household, PERMISSIONS } from "../fortressData";

// The fortress on a pairing page of its own: the phrase card with Show phrase
// and Change at the top, the fortress card with Leave and the switch for the
// other apps as two rows, then the other apps drawn with the app's own card,
// and no second Show phrase in the corner. The code carries the address of an
// own relay after the words. The app's card removes through the fortress's
// own window.
export default function FortressSettings() {
  const [said, setSaid] = useState("Nothing yet");
  const [permissions, setPermissions] = useState(PERMISSIONS);
  const [others, setOthers] = useState(true);
  const answers = household(setSaid, () => permissions, setPermissions);
  const text = fortressTextEn;
  return (
    <div className="fortress-demo">
      <Card title="Pairing phrase" hueIndex={0}>
        <FortressPhraseRow
          text={text}
          lang="en"
          app={HOME}
          pairedWith={["Pocket"]}
          phrasePassword
          phraseQr={(words) => `${words.join(" ")}\nhttps://relay.example`}
          onShowPhrase={answers.onShowPhrase}
          onChangePhrase={answers.onChangePhrase}
        />
      </Card>
      <FortressPairing
        text={text}
        lang="en"
        app={HOME}
        pairedWith={["Pocket"]}
        onLeave={answers.onLeave}
        hueIndex={1}
        after={<FortressSwitchRow text={text} lang="en" apps={APPS} on={others} onChange={setOthers} />}
      />
      <Fortress
        text={text}
        lang="en"
        app={HOME}
        joined
        apps={APPS}
        permissions={permissions}
        showOthers={others}
        hideSwitch
        hueStart={2}
        onJoin={answers.onJoin}
        onPermission={answers.onPermission}
        onRemove={answers.onRemove}
        renderApp={(app, hueIndex, remove) => (
          <InstanceCard
            data-own-card={app.id}
            logo={app.logo}
            name={app.name}
            badges={<Badge tone="ok">{text.connected}</Badge>}
            facts={app.instances.map((i) => i.device)}
            hueIndex={hueIndex}
            actions={
              remove && (
                <Button
                  label={text.remove}
                  labelKey="delete"
                  tone="subtle"
                  onClick={() => remove(app.instances[0]!.id, memberName(text, app, app.instances[0]!))}
                />
              )
            }
          />
        )}
      />
      <output data-hook="said">{said}</output>
    </div>
  );
}
