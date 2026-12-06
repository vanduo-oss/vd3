<script setup lang="ts">
import {
  VdButton,
  VdGoldenBento,
  VdGoldenSection,
  VdIcon,
} from "@vanduo-oss/vd3";

const tiles = [
  { title: "8×8 Major Anchor", surface: "phi-radial" as const, tag: "fib-8" },
  { title: "5×5 Secondary", surface: "golden-wave" as const, tag: "fib-5" },
  { title: "3×3 Tertiary", surface: "spiral" as const, tag: "fib-3" },
  { title: "2×2 Highlight", surface: "phyllotaxis" as const, tag: "fib-2" },
  { title: "1×1", surface: "vortex" as const, tag: "fib-1" },
  { title: "1×1", surface: "caustic" as const, tag: "fib-1" },
];
</script>

<template>
  <VdGoldenBento direction="cw" label="Fibonacci spiral showcase">
    <VdGoldenSection
      v-for="(tile, index) in tiles"
      :key="index"
      variant="tile"
      :surface="tile.surface"
      :tag="tile.tag"
      :title="tile.title"
      as="article"
    >
      <template v-if="index === 0" #actions>
        <VdButton variant="ink" size="sm">
          <VdIcon name="sparkle" /> Inspect Surface
        </VdButton>
      </template>
    </VdGoldenSection>
  </VdGoldenBento>
</template>
