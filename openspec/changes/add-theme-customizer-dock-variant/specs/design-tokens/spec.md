# design-tokens

## MODIFIED Requirements

### Requirement: dtcg-token-sources

The repo MUST hold the DTCG token sources in `tokens/`: `primitive/color.tokens.json`, `primitive/color.fib.tokens.json`, `primitive/motion.tokens.json`, `primitive/scale.tokens.json`, `semantic/color.tokens.json`, and `customizer/options.json` (24 `primary` options and 12 `neutral` options).

#### Scenario: token sources are well-formed

- **GIVEN** the committed files under `tokens/`
- **WHEN** the DTCG integrity spec walks every token leaf
- **THEN** each leaf has a non-empty `$type` and `$value`, and no token reference dangles

#### Scenario: customizer defaults are consistent

- **GIVEN** `tokens/customizer/options.json`
- **WHEN** its `defaults` block is checked against `palettes`, `primary`, `neutral`, `radius`, `fonts`, and `themeModes`
- **THEN** `primary` contains 24 hues (including `crimson`, `vermilion`, `gold`, `forest`, `cobalt`, `deep-purple`), `neutral` contains 12 scales (including `obsidian`, `graphite`, `mist`, `ash`, `taupe`, `sand`), every default names an existing option, and `palettes` includes both `open-color` and `fibonacci`

#### Scenario: Extended contract

- **WHEN** the remaining contract for this requirement is applied
- **THEN** the following behavior holds

Every DTCG leaf SHALL carry a non-empty `$type` and `$value`, every `{dot.path}` token reference SHALL resolve to an existing token, and every customizer default SHALL reference a declared option.

### Requirement: on-fill-foreground-tokens

The semantic token source and `css/core/tokens.css` MUST define `--vd-text-on-primary`, `--vd-text-on-primary-hover`, and `--vd-text-on-status` (`:root` defaults black / white / black), guaranteeing at least 4.5:1 WCAG contrast across all 24 `PRIMARY_COLORS` in light and dark themes.

#### Scenario: default indigo rest uses dark ink

- **GIVEN** `:root` with no `data-primary` (indigo)
- **WHEN** `--vd-text-on-primary` is resolved
- **THEN** it is `--vd-color-black` and contrast against `--vd-color-primary` is at least 4.5:1

#### Scenario: yellow stays dark-ink in dark theme

- **GIVEN** `html[data-primary="yellow"][data-theme="dark"]`
- **WHEN** `--vd-text-on-primary` is resolved
- **THEN** it is black or near-black, not `--vd-color-white`

#### Scenario: status fills share one dark-ink token

- **GIVEN** the shipped success, warning, error, info, and secondary fills
- **WHEN** `--vd-text-on-status` is resolved
- **THEN** it is black or near-black and each pair meets >= 4.5:1

#### Scenario: deep vivid primaries use crisp white ink in light mode

- **GIVEN** `html[data-primary="crimson"]`, `html[data-primary="forest"]`, `html[data-primary="cobalt"]`, or `html[data-primary="deep-purple"]` in light mode
- **WHEN** `--vd-text-on-primary` is resolved against `--vd-color-primary`
- **THEN** it resolves to `--vd-color-white` and achieves at least 4.5:1 contrast

#### Scenario: all 24 primaries meet AA contrast in dark and light themes

- **GIVEN** every hue in `PRIMARY_COLORS` across `open-color` and `fibonacci`
- **WHEN** rest and hover primary fills are evaluated in light and dark modes
- **THEN** every combination meets at least 4.5:1 WCAG contrast

#### Scenario: Extended contract

- **WHEN** the remaining contract for this requirement is applied
- **THEN** the following behavior holds

Hue and theme overrides MUST be token-driven (`html[data-primary="…"]` and `[data-theme="dark"]`) so components do not special-case hues. Bright primaries MUST resolve `--vd-text-on-primary` to black or near-black in both light and dark. Dark theme MUST NOT reset a bright fill's on-primary ink to white. Light `data-primary="black"` and deep jewel primaries (`crimson`, `forest`, `cobalt`, `deep-purple`) MAY use white ink in light mode where rest fill meets >= 4.5:1 against white. `--vd-text-inverse` MUST remain the dark-surface inverse token and MUST NOT be the on-fill contract. Consumers MAY override the three custom properties for custom primaries.
