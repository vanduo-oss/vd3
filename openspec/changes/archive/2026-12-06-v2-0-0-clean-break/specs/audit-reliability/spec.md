## REMOVED Requirements

### Requirement: No tokens-only CSS or core-only JS export in this change

**Reason**: The `./css/core` subpath export was permanently removed in v2.0.0; `@vanduo-oss/vd3/css` is the single stylesheet export.
**Migration**: Import `@vanduo-oss/vd3/css` instead of `@vanduo-oss/vd3/css/core`.
