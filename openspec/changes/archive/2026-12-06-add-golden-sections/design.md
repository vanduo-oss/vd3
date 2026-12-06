# Design: VdGoldenSection & VdGoldenBento

- **Pure Vue 3 & SSR-safe**: `useParallax(rootRef)` attaches to the outer wrapper element and scans `.vd-parallax` descendants inside `onMounted`, safely skipping SSR and `prefers-reduced-motion: reduce`.
- **Single class contract**: Styling relies exclusively on `--vd-*` design tokens (`--vd-space-fib-*`, `--vd-radius-fib-*`, `--vd-glass-blur-*`, `--vd-shadow-xl`, `--vd-duration-*`), passing `check-motion-tokens` and `check-class-coverage`.
- **Composable slots**: `VdGoldenSection` accepts `eyebrow`, `title`, `lead`, `default`, `actions`, and `aside`, rendering either a `1 : 1.618` split (`.is-reversed` flips to `1.618 : 1`) or single-column `.is-single` card for `variant="tile"` or single-pane rows.
- **Fibonacci spiral bento**: `VdGoldenBento` uses a `13x8` CSS grid (`aspect-ratio: 13 / 8`) with deterministic `grid-area` placement for 1–6 children (clockwise default, `.is-ccw` mirrored), collapsing cleanly to 2 columns at `<= 991px` and 1 column at `<= 600px`.
