# theme-runtime

## ADDED Requirements

### Requirement: primary-color-unified-split-mode

`useThemePreference()` MUST support `primaryMode` (`"unified" | "split"`, default `"unified"`, configurable via `setThemeDefaults({ PRIMARY_MODE })` and `setPrimaryMode()`) alongside `primaryLight` and `primaryDark` fields persisted under `{prefix}primary-mode`, `{prefix}primary-color-light`, and `{prefix}primary-color-dark`.

#### Scenario: unified mode shares one primary across light and dark

- **GIVEN** `useThemePreference()` in default `"unified"` mode
- **WHEN** `setPrimary("crimson")` is called in light mode and `setTheme("dark")` follows
- **THEN** `state.primary` remains `"crimson"` in both light and dark modes

#### Scenario: split mode maintains independent light and dark primaries

- **GIVEN** `useThemePreference()` with `setPrimaryMode("split")`
- **WHEN** `"black"` is set in light mode and `"cyan"` is set in dark mode
- **THEN** switching between `"light"` and `"dark"` resolves `state.primary` and `html[data-primary]` to `"black"` and `"cyan"` respectively, and both persist independently

### Requirement: theme-favicon-sync

The package root MUST export `useThemeFavicon`, `sanitizeFaviconColor`, and `ThemeFaviconOptions` to synchronize `<link rel="icon">` with live theme primary colors using sanitized SVG data URIs.

#### Scenario: favicon updates on primary change and rejects unsafe color strings

- **GIVEN** `useThemeFavicon()` mounted against a document with `<link rel="icon">`
- **WHEN** `data-primary` changes on `<html>` or an unsafe color string is passed to `sanitizeFaviconColor()`
- **THEN** `<link rel="icon">` updates to a valid `data:image/svg+xml` URI for valid colors and `sanitizeFaviconColor()` rejects injected markup
