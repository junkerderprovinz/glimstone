<script lang="ts">
  import { Badge, Button, Card, Fortress, FortressPairing, FortressPhraseRow, FortressSwitchRow, InstanceCard } from "@glimstone/svelte";
  import { fortressTextEn as text, memberName } from "@glimstone/core";
  import { APPS, HOME, household, PERMISSIONS } from "../fortressData";

  // The fortress on a pairing page of its own: the phrase card with Show phrase
  // and Change at the top, the fortress card with Leave and the switch for the
  // other apps as two rows, then the other apps drawn with the app's own card,
  // and no second Show phrase in the corner. The code carries the address of an
  // own relay after the words. The app's card removes through the fortress's
  // own window.
  let said = $state("Nothing yet");
  let permissions = $state.raw(PERMISSIONS);
  let others = $state(true);
  const answers = household(
    (what) => (said = what),
    () => permissions,
    (next) => (permissions = next),
  );
</script>

<div class="fortress-demo">
  <Card title="Pairing phrase" hueIndex={0}>
    <FortressPhraseRow
      {text}
      lang="en"
      app={HOME}
      pairedWith={["Pocket"]}
      phrasePassword
      phraseQr={(words) => `${words.join(" ")}\nhttps://relay.example`}
      onShowPhrase={answers.onShowPhrase}
      onChangePhrase={answers.onChangePhrase}
    />
  </Card>
  <FortressPairing {text} lang="en" app={HOME} pairedWith={["Pocket"]} onLeave={answers.onLeave} hueIndex={1}>
    {#snippet after()}<FortressSwitchRow {text} lang="en" apps={APPS} on={others} onChange={(next) => (others = next)} />{/snippet}
  </FortressPairing>
  <Fortress
    {text}
    lang="en"
    app={HOME}
    joined
    apps={APPS}
    {permissions}
    showOthers={others}
    hideSwitch
    hueStart={2}
    onJoin={answers.onJoin}
    onPermission={answers.onPermission}
    onRemove={answers.onRemove}
  >
    {#snippet renderApp(app, hueIndex, remove)}
      <InstanceCard data-own-card={app.id} logo={app.logo} name={app.name} facts={app.instances.map((i) => i.device)} {hueIndex} actions={remove ? actions : undefined}>
        {#snippet badges()}<Badge tone="ok">{text.connected}</Badge>{/snippet}
      </InstanceCard>
      {#snippet actions()}
        <Button label={text.remove} labelKey="delete" tone="subtle" onClick={() => remove?.(app.instances[0]!.id, memberName(text, app, app.instances[0]!))} />
      {/snippet}
    {/snippet}
  </Fortress>
  <output data-hook="said">{said}</output>
</div>
