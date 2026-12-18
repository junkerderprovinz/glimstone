<script setup lang="ts">
import { ref } from "vue";
import { Badge, Button, Card, Fortress, FortressPairing, FortressPhraseRow, FortressSwitchRow, InstanceCard } from "@glimstone/vue";
import { fortressTextEn as text, memberName } from "@glimstone/core";
import { APPS, HOME, household, PERMISSIONS } from "../fortressData";

// The fortress on a pairing page of its own: the phrase card with Show phrase
// and Change at the top, the fortress card with Leave and the switch for the
// other apps as two rows, then the other apps drawn with the app's own card,
// and no second Show phrase in the corner. The code carries the address of an
// own relay after the words. The app's card removes through the fortress's
// own window.
const said = ref("Nothing yet");
const permissions = ref(PERMISSIONS);
const others = ref(true);
const answers = household(
  (what) => (said.value = what),
  () => permissions.value,
  (next) => (permissions.value = next),
);
const qr = (words: string[]) => `${words.join(" ")}\nhttps://relay.example`;
</script>

<template>
  <div class="fortress-demo">
    <Card title="Pairing phrase" :hue-index="0">
      <FortressPhraseRow
        :text="text"
        lang="en"
        :app="HOME"
        :paired-with="['Pocket']"
        phrase-password
        :phrase-qr="qr"
        :on-show-phrase="answers.onShowPhrase"
        :on-change-phrase="answers.onChangePhrase"
      />
    </Card>
    <FortressPairing :text="text" lang="en" :app="HOME" :paired-with="['Pocket']" :on-leave="answers.onLeave" :hue-index="1">
      <template #after><FortressSwitchRow :text="text" lang="en" :apps="APPS" :on="others" @change="others = $event" /></template>
    </FortressPairing>
    <Fortress
      :text="text"
      lang="en"
      :app="HOME"
      joined
      :apps="APPS"
      :permissions="permissions"
      :show-others="others"
      hide-switch
      :hue-start="2"
      :on-join="answers.onJoin"
      :on-permission="answers.onPermission"
      :on-remove="answers.onRemove"
    >
      <template #app="{ app, hueIndex, remove }">
        <InstanceCard :data-own-card="app.id" :logo="app.logo" :name="app.name" :facts="app.instances.map((i) => i.device)" :hue-index="hueIndex">
          <template #badges><Badge tone="ok">{{ text.connected }}</Badge></template>
          <template v-if="remove" #actions>
            <Button :label="text.remove" label-key="delete" tone="subtle" @click="remove(app.instances[0].id, memberName(text, app, app.instances[0]))" />
          </template>
        </InstanceCard>
      </template>
    </Fortress>
    <output data-hook="said">{{ said }}</output>
  </div>
</template>
