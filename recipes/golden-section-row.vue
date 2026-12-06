<script setup lang="ts">
import { VdButton, VdGoldenSection, VdIcon } from "@vanduo-oss/vd3";
</script>

<template>
  <VdGoldenSection
    variant="row"
    surface="grid"
    eyebrow="01 · PROPORTION & MOTION"
    tag=".vd-surface-grid"
    title="Built on the Fibonacci Spine"
  >
    <template #lead>
      Every spacing step, container width, elevation shadow, and transition
      duration follows the Fibonacci sequence and the 1 : 1.618 golden ratio.
    </template>

    <ul class="vd-golden-section-list">
      <li>
        <strong>Fibonacci Motion</strong> — Duration tokens from 55ms to 987ms.
      </li>
      <li>
        <strong>Seemore Glass</strong> — Adaptive frosted panels over surfaces.
      </li>
    </ul>

    <template #actions>
      <VdButton variant="ink">
        <VdIcon name="arrow-right" /> Explore Tokens
      </VdButton>
    </template>

    <template #aside>
      <div class="vd-golden-section-spec-block">
        <div class="vd-golden-section-spec-header">
          <strong>Golden Ratio Split</strong>
          <code class="vd-golden-section-tag">1fr : 1.618fr</code>
        </div>
        <hr class="vd-golden-section-divider" />
        <p class="vd-m-0">
          Place interactive demos, spec meters, or live previews in the major
          column.
        </p>
      </div>
    </template>
  </VdGoldenSection>
</template>
