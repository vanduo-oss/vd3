/**
 * Vanduo Built-in SVG Chrome Icons (100% first-party, zero external dependencies).
 * Clean 24x24 geometric primitives using `currentColor` for seamless theming.
 */

export interface BuiltinIconDef {
  readonly body: string;
  readonly filledBody?: string;
}

export const BUILTIN_ICONS: Readonly<Record<string, BuiltinIconDef>> = {
  close: {
    body: '<path d="M18 6 6 18M6 6l12 12"/>',
  },
  check: {
    body: '<path d="M20 6 9 17l-5-5"/>',
  },
  copy: {
    body: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
  },
  search: {
    body: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  },
  reset: {
    body: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
  },
  plus: {
    body: '<path d="M12 5v14M5 12h14"/>',
  },
  minus: {
    body: '<path d="M5 12h14"/>',
  },
  "arrow-left": {
    body: '<path d="M19 12H5M12 19l-7-7 7-7"/>',
  },
  "arrow-right": {
    body: '<path d="M5 12h14M12 5l7 7-7 7"/>',
  },
  "chevron-left": {
    body: '<path d="m15 18-6-6 6-6"/>',
  },
  "chevron-right": {
    body: '<path d="m9 18 6-6-6-6"/>',
  },
  "chevron-up": {
    body: '<path d="m18 15-6-6-6 6"/>',
  },
  "chevron-down": {
    body: '<path d="m6 9 6 6 6-6"/>',
  },
  "chevrons-up-down": {
    body: '<path d="m7 15 5 5 5-5M7 9l5-5 5 5"/>',
  },
  "chevrons-left": {
    body: '<path d="m11 17-5-5 5-5M18 17l-5-5 5-5"/>',
  },
  "chevrons-right": {
    body: '<path d="m6 17 5-5-5-5M13 17l5-5-5-5"/>',
  },
  menu: {
    body: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  },
  filter: {
    body: '<path d="M4 6h16M7 12h10M10 18h4"/>',
  },
  "external-link": {
    body: '<path d="M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
  },
  eye: {
    body: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
  },
  "eye-off": {
    body: '<path d="M9.9 4.2A10.9 10.9 0 0 1 12 4c6.5 0 10 8 10 8a17.7 17.7 0 0 1-4.3 5.4M6.6 6.6A17.7 17.7 0 0 0 2 12s3.5 8 10 8a10.6 10.6 0 0 0 5.4-1.6M2 2l20 20"/><path d="M10.6 10.6a2 2 0 0 0 2.8 2.8"/>',
  },
  sun: {
    body: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  },
  moon: {
    body: '<path d="M20.3 14.5A8.5 8.5 0 0 1 9.5 3.7a8.5 8.5 0 1 0 10.8 10.8Z"/>',
    filledBody:
      '<path d="M20.3 14.5A8.5 8.5 0 0 1 9.5 3.7a8.5 8.5 0 1 0 10.8 10.8Z"/>',
  },
  monitor: {
    body: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
  },
  swatches: {
    body: '<rect x="4" y="4" width="6" height="16" rx="1.5"/><path d="M10 6.5 16.5 4.5l2.5 5.5-9 3.5"/><path d="M10 14.5 19.5 14l.5 6H10"/>',
  },
  palette: {
    body: '<circle cx="12" cy="12" r="9"/><circle cx="9" cy="10" r="1"/><circle cx="13" cy="8.5" r="1"/><circle cx="15.5" cy="12" r="1"/>',
  },
  sparkles: {
    body: '<path d="m12 3 1.8 4.2L18 9l-4.2 1.8L12 15l-1.8-4.2L6 9l4.2-1.8L12 3Z"/><path d="m19 15 .9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15Z"/>',
  },
  info: {
    body: '<circle cx="12" cy="12" r="9"/><path d="M12 16v-4M12 8h.01"/>',
  },
  "check-circle": {
    body: '<circle cx="12" cy="12" r="9"/><path d="m9 12 2 2 4-4"/>',
  },
  warning: {
    body: '<path d="M10.3 4.3 2.5 18a2 2 0 0 0 1.7 3h15.6a2 2 0 0 0 1.7-3L13.7 4.3a2 2 0 0 0-3.4 0Z"/><path d="M12 9v4M12 17h.01"/>',
  },
  error: {
    body: '<circle cx="12" cy="12" r="9"/><path d="m15 9-6 6M9 9l6 6"/>',
  },
  bell: {
    body: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M10.3 21a2 2 0 0 0 3.4 0"/>',
  },
  home: {
    body: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-9.5Z"/>',
    filledBody:
      '<path d="M12 2.2 2.4 10a1 1 0 0 0-.4.8V20a2 2 0 0 0 2 2h5.5a.5.5 0 0 0 .5-.5V15h4v6.5a.5.5 0 0 0 .5.5H20a2 2 0 0 0 2-2v-9.2a1 1 0 0 0-.4-.8L12 2.2Z"/>',
  },
  book: {
    body: '<path d="M2 5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16a2 2 0 0 0-2-2H4a2 2 0 0 1-2-2V5Z"/><path d="M22 5a2 2 0 0 0-2-2h-6a2 2 0 0 0-2 2v16a2 2 0 0 1 2-2h6a2 2 0 0 0 2-2V5Z"/>',
    filledBody:
      '<path d="M4 2a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h6c.7 0 1.4.4 1.8 1h.4c.4-.6 1.1-1 1.8-1h6a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2h-6a3 3 0 0 0-2 .8A3 3 0 0 0 10 2H4Z"/>',
  },
  clock: {
    body: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  },
  calendar: {
    body: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>',
  },
  play: {
    body: '<polygon points="6 4 20 12 6 20 6 4"/>',
    filledBody: '<polygon points="6 4 20 12 6 20 6 4"/>',
  },
  pause: {
    body: '<rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/>',
    filledBody:
      '<rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/>',
  },
  compass: {
    body: '<circle cx="12" cy="12" r="9"/><polygon points="15.5 8.5 13.5 13.5 8.5 15.5 10.5 10.5 15.5 8.5"/>',
  },
  cube: {
    body: '<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z"/><path d="M12 12 20 7.5M12 12v9M12 12 4 7.5"/>',
  },
  puzzle: {
    body: '<path d="M14 4a2 2 0 1 0-4 0H6a1 1 0 0 0-1 1v4a2 2 0 1 1 0 4v5a1 1 0 0 0 1 1h4a2 2 0 1 1 4 0h4a1 1 0 0 0 1-1v-4a2 2 0 1 0 0-4V5a1 1 0 0 0-1-1h-4Z"/>',
  },
  cursor: {
    body: '<path d="m5 3 14 8-6.2 1.8L11 19 5 3Z"/>',
  },
  table: {
    body: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M9 10v10"/>',
  },
  "file-text": {
    body: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6Z"/><path d="M14 2v6h6M8 13h8M8 17h5"/>',
  },
  rocket: {
    body: '<path d="M12 3c4 2 6 6 6 10l-3 3H9l-3-3c0-4 2-8 6-10Z"/><circle cx="12" cy="10" r="1.5"/><path d="M9 16 7 20l5-2 5 2-2-4"/>',
  },
  code: {
    body: '<path d="m8 8-4 4 4 4M16 8l4 4-4 4M14 4l-4 16"/>',
  },
  layers: {
    body: '<path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5M3 16l9 5 9-5"/>',
  },
  tree: {
    body: '<rect x="9" y="3" width="6" height="4" rx="1"/><rect x="3" y="15" width="6" height="4" rx="1"/><rect x="15" y="15" width="6" height="4" rx="1"/><path d="M12 7v4M6 15v-4h12v4"/>',
    filledBody:
      '<rect x="9" y="3" width="6" height="4" rx="1"/><rect x="3" y="15" width="6" height="4" rx="1"/><rect x="15" y="15" width="6" height="4" rx="1"/><path d="M12 7v4M6 15v-4h12v4"/>',
  },
  circle: {
    body: '<circle cx="12" cy="12" r="8"/>',
    filledBody: '<circle cx="12" cy="12" r="8"/>',
  },
  star: {
    body: '<polygon points="12 3 14.9 8.9 21.4 9.8 16.7 14.4 17.8 20.8 12 17.8 6.2 20.8 7.3 14.4 2.6 9.8 9.1 8.9 12 3"/>',
    filledBody:
      '<polygon points="12 3 14.9 8.9 21.4 9.8 16.7 14.4 17.8 20.8 12 17.8 6.2 20.8 7.3 14.4 2.6 9.8 9.1 8.9 12 3"/>',
  },
  heart: {
    body: '<path d="M12 20.5s-7.5-4.7-9.2-9.2C1.7 8.4 3.7 5 7 5c2 0 3.7 1.1 5 2.8C13.3 6.1 15 5 17 5c3.3 0 5.3 3.4 4.2 6.3-1.7 4.5-9.2 9.2-9.2 9.2Z"/>',
    filledBody:
      '<path d="M12 20.5s-7.5-4.7-9.2-9.2C1.7 8.4 3.7 5 7 5c2 0 3.7 1.1 5 2.8C13.3 6.1 15 5 17 5c3.3 0 5.3 3.4 4.2 6.3-1.7 4.5-9.2 9.2-9.2 9.2Z"/>',
  },
  "arrow-up": {
    body: '<path d="M12 19V5M5 12l7-7 7 7"/>',
  },
  stop: {
    body: '<rect x="6" y="6" width="12" height="12" rx="2"/>',
    filledBody:
      '<rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor" stroke="none"/>',
  },
  paperclip: {
    body: '<path d="m21 12-8.5 8.5a5.5 5.5 0 0 1-7.8-7.8L13 4.4a3.7 3.7 0 0 1 5.2 5.2l-8.3 8.3a1.8 1.8 0 0 1-2.6-2.6l7.8-7.7"/>',
  },
  image: {
    body: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="m21 16-5-5-9 9"/>',
  },
  bot: {
    body: '<rect x="5" y="8" width="14" height="11" rx="2.5"/><path d="M12 8V4M9 4h6"/><circle cx="9.5" cy="13" r="1" fill="currentColor" stroke="none"/><circle cx="14.5" cy="13" r="1" fill="currentColor" stroke="none"/><path d="M9.5 16.5h5"/>',
  },
  user: {
    body: '<circle cx="12" cy="8" r="4"/><path d="M4 20c1.5-3.5 4.5-5 8-5s6.5 1.5 8 5"/>',
  },
  "dots-three": {
    body: '<circle cx="5" cy="12" r="1.4" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none"/><circle cx="19" cy="12" r="1.4" fill="currentColor" stroke="none"/>',
    filledBody:
      '<circle cx="5" cy="12" r="1.4" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none"/><circle cx="19" cy="12" r="1.4" fill="currentColor" stroke="none"/>',
  },
  wrench: {
    body: '<path d="M14.5 6.5a4.5 4.5 0 0 0-6 5.6L3 17.6a2 2 0 1 0 2.8 2.8l5.5-5.5a4.5 4.5 0 0 0 5.7-6l-3 3-2.5-.7-.7-2.5 3.7-2.6Z"/>',
  },
  "arrows-out-cardinal": {
    body: '<path d="M12 2v6M12 16v6M2 12h6M16 12h6"/><path d="m9 5 3-3 3 3M9 19l3 3 3-3M5 9 2 12l3 3M19 9l3 3-3 3"/>',
  },
};

const LEGACY_ALIASES: Readonly<Record<string, string>> = {
  x: "close",
  "magnifying-glass": "search",
  "caret-left": "chevron-left",
  "caret-right": "chevron-right",
  "caret-up": "chevron-up",
  "caret-down": "chevron-down",
  "caret-double-left": "chevrons-left",
  "caret-double-right": "chevrons-right",
  "calendar-dots": "calendar",
  "eye-slash": "eye-off",
  desktop: "monitor",
  house: "home",
  "book-open-text": "book",
  "clock-counter-clockwise": "clock",
  "arrow-counter-clockwise": "reset",
  "rocket-launch": "rocket",
  "puzzle-piece": "puzzle",
  "cursor-click": "cursor",
  "x-circle": "error",
  "warning-circle": "warning",
  "tree-structure": "tree",
  "funnel-simple": "filter",
  robot: "bot",
  "arrows-out": "arrows-out-cardinal",
};

export function resolveBuiltinIcon(
  rawName: string,
  filled = false,
): { body: string; isFilled: boolean } {
  const normalized = rawName.replace(/^ph-/, "");
  const key = LEGACY_ALIASES[normalized] ?? normalized;
  const def = BUILTIN_ICONS[key] ?? BUILTIN_ICONS.circle;
  if (filled && def.filledBody) {
    return { body: def.filledBody, isFilled: true };
  }
  return { body: def.body, isFilled: false };
}
