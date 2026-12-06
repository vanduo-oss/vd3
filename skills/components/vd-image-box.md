---
name: vd-image-box
export: VdImageBox
docs: https://vd3.vanduo.dev/media/image-box.md
---

<!-- api:begin (generated — do not edit) -->
# VdImageBox

`import { VdImageBox } from "@vanduo-oss/vd3";`

## Props

| Prop | Type | Required | Description |
| --- | --- | --- | --- |
| `src` | `string \| undefined` | No | — |
| `fullSrc` | `string \| undefined` | No | — |
| `alt` | `string \| undefined` | No | — |
| `caption` | `string \| undefined` | No | — |
| `items` | `VdImageItem[] \| undefined` | No | — |
| `layout` | `GalleryLayout \| undefined` | No | — |
| `columns` | `4 \| 2 \| 3 \| undefined` | No | — |
| `gap` | `GalleryGap \| undefined` | No | — |
| `ratio` | `GalleryRatio \| undefined` | No | — |
| `captionDisplay` | `"overlay" \| "lightbox" \| "below" \| undefined` | No | — |
| `group` | `string \| undefined` | No | — |

## Emits

None.

## Slots

None.

## Exported Types

- `VdImageItem`: `VdImageItem`
<!-- api:end -->

## Usage & gotchas

- Dual-mode API: pass `src` (plus optional `fullSrc`, `alt`, `caption`) for a single image (`layout` defaults to `"single"`), or `items` (`VdImageItem[]`) for a gallery (`layout` defaults to `"grid"` when `items.length > 1`).
- Clicking any thumbnail opens a shared `<body>`-mounted lightbox via `useImageBox` (refcounted across instances; closes on `Escape`, backdrop click, or scrolling more than 50px).
- `group` sets `data-image-box-group` to scope prev/next lightbox navigation; thumbnails without `group` share the empty group `""` within their gallery container.
- `captionDisplay` defaults to `"lightbox"` (visible only inside the lightbox); use `"below"` or `"overlay"` to also render `<figcaption>` on thumbnails. `columns` defaults to `4` when `layout="bento"` and `3` otherwise.

## Minimal example

```vue
<script setup lang="ts">
import { VdImageBox, type VdImageItem } from "@vanduo-oss/vd3";

const items: VdImageItem[] = [
  { src: "/thumb-1.jpg", fullSrc: "/full-1.jpg", alt: "Coastline", caption: "Morning tide" },
  { src: "/thumb-2.jpg", fullSrc: "/full-2.jpg", alt: "Harbor", caption: "Quiet harbor" },
];
</script>

<template>
  <VdImageBox
    :items="items"
    layout="grid"
    :columns="2"
    ratio="4-3"
    caption-display="below"
    group="travel"
  />
</template>
```
