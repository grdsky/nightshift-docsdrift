# Morning report — Docs Drift Night Crew

Shift started: 2026-12-18T09:05:39.154Z
Cycles completed: 13
Restarts survived: 10
Findings (deduplicated): 5

## What needs your attention

- [undocumented-export] src/pricing.mjs — Exported function applyDiscount is not mentioned in README (first seen cycle 1)
- [broken-link] README.md — README links to missing file docs/usage.md (first seen cycle 1)
- [undocumented-export] src/pricing.mjs — Exported function formatMoney is not mentioned in README (first seen cycle 1)
- [stale-doc] README.md — README documents legacyCoupon() but it does not exist in source (first seen cycle 1)
- [todo] src/pricing.mjs — TODO: support multi-currency rounding before the next release (first seen cycle 1)

## Honest notes

- The crew only reports drift; it never edits code or docs by itself.
- Fixes are handed to Tirion/SonarQube for a human-approved change, not merged overnight.
