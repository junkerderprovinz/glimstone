<script setup lang="ts">
import { ref } from "vue";
import { EMPTY_ART } from "@glimstone/core";
import { Card, ConnectionRow, Meter } from "@glimstone/vue";
import { ADD_TILES, CONNECTION_TEXT, TARGETS } from "../connectionData";
import { glyph } from "../vue/glyph";

const said = ref("Nothing pressed yet");
</script>

<template>
  <div style="display: grid; gap: 24px; width: 100%; max-width: 1280px; padding-top: 12px">
    <Card title="Add a target">
      <div class="glim-choice-grid">
        <button v-for="t in ADD_TILES" :key="t.id" type="button" class="glim-choice glim-choice--stacked" @click="said = `Adding: ${t.title}`">
          <span class="glim-choice-art" aria-hidden="true" v-html="EMPTY_ART[t.art]" />
          <span>
            <span class="glim-choice-title">{{ t.title }}</span>
            <span class="glim-choice-sub">{{ t.sub }}</span>
          </span>
        </button>
      </div>
    </Card>
    <Card title="Your targets">
      <div class="glim-connection-list">
        <ConnectionRow
          v-for="t in TARGETS"
          :key="t.id"
          :name="t.name"
          :mark="typeof t.mark === 'string' ? glyph(t.mark) : t.mark"
          :status="t.place"
          :state="t.state"
          :state-label="t.stateLabel"
          :test="t.test"
          :text="CONNECTION_TEXT"
          @test="said = `Testing ${t.name}`"
          @edit="said = `Editing ${t.name}`"
          @remove="said = `Removed ${t.name}`"
        >
          <p v-if="t.why" class="glim-connection-status">{{ t.why }}</p>
          <Meter v-if="t.space" :space="t.space" :label="`Space on ${t.name}`" />
        </ConnectionRow>
      </div>
      <output>{{ said }}</output>
    </Card>
  </div>
</template>
