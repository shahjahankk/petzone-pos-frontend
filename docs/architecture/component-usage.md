# Frontend Component & Module Usage Map

This map records shared or cross-feature modules that more than one file depends on.
Feature-local helpers are intentionally omitted; their directory tree and imports are
sufficient. Update this file in the same change whenever a shared module is added,
moved, renamed, removed, or gains/loses a consumer.

## Shared modules

### `utils/posTerminalHelpers.mjs`

- **Responsibility:** Pure POS terminal helpers for quantity normalization/input
  reading and the default per-tab sale state.
- **Consumers:**
  - `app/pos/terminal/page.js`
  - `scripts/test-pos-terminal.js`
- **Public contract:**
  - `normalizeQuantity(value, fallback = 1) -> number` — parses a positive quantity,
    rounds to 2 decimals, clamps to a minimum of `0.01`, and falls back to a valid
    positive fallback (or `1`).
  - `readQuantityInput(input, fallback = 1) -> number` — normalizes `input.value`,
    writes the normalized number back to the input when present, and returns it.
  - `createEmptyTabState(overrides = {}) -> object` — returns a fresh per-tab sale
    state (empty cart, default customer/payment/settlement fields) with `overrides`
    applied last.
- **Tests:** `scripts/test-pos-terminal.js` (`npm run test:pos`).
- **Notes:** Kept framework-free so it can be imported by both the Next.js client
  page and the plain Node test script. Cart/price calculation helpers remain local
  to the POS page until they are extracted in the POS refactor slices.

### `app/dashboard/inventory/inventoryFiltering.mjs`

- **Responsibility:** Pure client-side inventory filtering and display helpers
  (stock/sold/returned filters, active-filter summary text, scope display name).
- **Consumers:**
  - `app/dashboard/inventory/page.js`
  - `scripts/test-inventory-filters.js`
- **Public contract:**
  - `applyClientFilters(inventory, { stockFilter, soldFilter, returnedFilter }) -> array`
  - `buildFilterSummary({ ...filterState }) -> string[]`
  - `getScopeDisplayName(item, scopeNameMap) -> string`
- **Tests:** `scripts/test-inventory-filters.js` (`npm run test:inventory`).
- **Notes:** Framework-free so the same logic can be unit-tested from Node. The
  inventory filters/table components are feature-local (single consumer) and are
  intentionally not promoted to shared `components/`.
