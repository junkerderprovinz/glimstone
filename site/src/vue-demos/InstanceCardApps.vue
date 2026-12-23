<script setup lang="ts">
import { ref } from "vue";
import { Badge, Card, InstanceCard, RoleToggle } from "@glimstone/vue";
import type { RoleState } from "@glimstone/core";
import { Glyph, glyph } from "../vue/glyph";
import { COLUMN, DEMO_APPS, LAYOUT, OPEN_HINT, PEER, ROLES, ROLES_AT_START, roleLineFor, type RoleKind } from "../instanceCardData";

// Two apps side by side, each with its own grid: Alpha's cards are as tall as
// each other and Bravo's as tall as Atlas with its roles. Open and the roles
// say what they would do.
const said = ref("Nothing yet");
const roles = ref({ ...ROLES_AT_START });
const set = (kind: RoleKind, state: RoleState) => (roles.value = { ...roles.value, [kind]: state });
function turnOn(kind: RoleKind, label: string) {
  set(kind, "waiting");
  said.value = `Asked ${PEER} for ${label}`;
}
function turnOff(kind: RoleKind, label: string) {
  set(kind, "off");
  said.value = `${label} off`;
}
</script>

<template>
  <div style="width: 100%">
    <div :style="LAYOUT">
      <section v-for="app in DEMO_APPS" :key="app.id" :data-app="app.id" :style="COLUMN">
        <h3 class="glim-eyebrow">{{ app.name }}</h3>
        <Card title="Instances" :hint="OPEN_HINT">
          <div class="glim-instance-grid">
            <InstanceCard
              v-for="(inst, i) in app.instances"
              :key="inst.id"
              :data-instance="inst.id"
              :name="inst.name"
              :eyebrow="inst.eyebrow"
              :system="inst.system"
              :facts="inst.facts"
              :figures="inst.figures"
              :note="inst.note"
              :hue-index="i"
              @open="said = `Opened ${inst.name}`"
            >
              <template #logo><Glyph :name="app.logo" /></template>
              <template #badges>
                <Badge v-if="inst.self" tone="neutral">This instance</Badge>
                <Badge v-else tone="ok">Connected</Badge>
              </template>
              <template v-if="inst.id === 'atlas'" #default>
                <div class="glim-role-toggles">
                  <RoleToggle
                    v-for="r in ROLES"
                    :key="r.kind"
                    :data-role="r.kind"
                    :label="r.label"
                    :glyph="glyph(r.glyph)"
                    :state="roles[r.kind]"
                    :line="roleLineFor(roles[r.kind])"
                    @turn-on="turnOn(r.kind, r.label)"
                    @turn-off="turnOff(r.kind, r.label)"
                  />
                </div>
              </template>
            </InstanceCard>
          </div>
        </Card>
      </section>
    </div>
    <output data-hook="said">{{ said }}</output>
  </div>
</template>
