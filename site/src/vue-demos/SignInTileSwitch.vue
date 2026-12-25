<script setup lang="ts">
import { ref } from "vue";
import { Button, ConnectionRow, CopyField, FieldRow, SignInReauthWindow, SignInTile, Toggle, type SignInTileCard } from "@glimstone/vue";
import { signInReauthTextEn } from "@glimstone/core";
import { CONNECTION_TEXT } from "../connectionData";
import { glyph } from "../vue/glyph";
import { DEMO_ADDRESS, demoKit, demoTime, IDENTITY_PROVIDERS, TILE_TEXT, UNLOCK } from "../signInData";

const CARDS: SignInTileCard[] = ["password", "signIn", "passkeys"];

// The switch that turns the sign-in off, beside the password and the passkeys,
// with a way in of the app's own after them and a row of the app's own under
// it. Turning it off asks for the password and leaves the password, the
// switch and that row.
const api = demoKit();
const said = ref("Nothing yet");
const unlock = ref(true);
</script>

<template>
  <div class="signin-tile-demo">
    <SignInTile :api="api" :text="TILE_TEXT" lang="en" app="Bravo" :providers="IDENTITY_PROVIDERS" :cards="CARDS" :time="demoTime" :notify="(m: string) => (said = m)">
      <template #ways>
        <ConnectionRow :name="UNLOCK.name" :mark="glyph(UNLOCK.glyph)" :status="UNLOCK.status" :text="CONNECTION_TEXT">
          <template #control>
            <Toggle v-model="unlock" :label="UNLOCK.name" hide-label />
          </template>
        </ConnectionRow>
      </template>
      <template #add-ways>
        <Button :label="UNLOCK.add" :label-key="null" :glyph="glyph(UNLOCK.glyph)" disabled :title="TILE_TEXT.needsPassword.title" />
      </template>
      <FieldRow label="Address">
        <CopyField :value="DEMO_ADDRESS" />
      </FieldRow>
    </SignInTile>
    <SignInReauthWindow :api="api" :text="signInReauthTextEn" />
    <output data-hook="said">{{ said }}</output>
  </div>
</template>
