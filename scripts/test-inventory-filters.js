const assert = require('node:assert/strict')

const main = async () => {
  const { applyClientFilters, buildFilterSummary, getScopeDisplayName } = await import(
    '../app/dashboard/inventory/inventoryFiltering.mjs'
  )

  const item = (overrides) => ({
    id: 1,
    name: 'Item',
    currentStock: 10,
    minStockLevel: 5,
    maxStockLevel: 20,
    totalSold: 0,
    totalReturned: 0,
    scopeType: 'BRANCH',
    scopeId: 1,
    ...overrides,
  })

  const inventory = [
    item({ id: 1, currentStock: 10 }),
    item({ id: 2, currentStock: 0 }),
    item({ id: 3, currentStock: -3 }),
    item({ id: 4, currentStock: 25 }),
    item({ id: 5, currentStock: 2, minStockLevel: 5 }),
    item({ id: 6, totalSold: 4 }),
    item({ id: 7, totalSold: 0 }),
    item({ id: 8, totalReturned: 2 }),
    item({ id: 9, totalReturned: 0 }),
  ]

  const base = { stockFilter: 'all', soldFilter: 'all', returnedFilter: 'all' }
  assert.deepEqual(applyClientFilters(inventory, base).map(i => i.id), [1, 2, 3, 4, 5, 6, 7, 8, 9])
  assert.deepEqual(applyClientFilters(inventory, { ...base, stockFilter: 'low' }).map(i => i.id), [5])
  assert.deepEqual(applyClientFilters(inventory, { ...base, stockFilter: 'out' }).map(i => i.id), [2, 3])
  assert.deepEqual(applyClientFilters(inventory, { ...base, stockFilter: 'negative' }).map(i => i.id), [3])
  assert.deepEqual(applyClientFilters(inventory, { ...base, stockFilter: 'high' }).map(i => i.id), [4])
  assert.deepEqual(applyClientFilters(inventory, { ...base, soldFilter: 'sold' }).map(i => i.id), [6])
  assert.deepEqual(applyClientFilters(inventory, { ...base, soldFilter: 'not_sold' }).map(i => i.id), [1, 2, 3, 4, 5, 7, 8, 9])
  assert.deepEqual(applyClientFilters(inventory, { ...base, returnedFilter: 'returned' }).map(i => i.id), [8])
  assert.deepEqual(applyClientFilters(inventory, { ...base, returnedFilter: 'not_returned' }).map(i => i.id), [1, 2, 3, 4, 5, 6, 7, 9])

  // Non-array and missing input are treated as empty without throwing.
  assert.deepEqual(applyClientFilters(null, base), [])
  assert.deepEqual(applyClientFilters(undefined, base), [])
  assert.deepEqual(applyClientFilters([], base), [])

  // buildFilterSummary: empty by default
  const summaryBase = {
    searchTerm: '',
    categoryFilter: 'all',
    stockFilter: 'all',
    scopeFilter: 'all',
    soldFilter: 'all',
    returnedFilter: 'all',
    isAdminMode: false,
    scopeInfo: null,
    user: { role: 'ADMIN' },
    scopeNameMap: { branches: {}, warehouses: {} },
    selectedWarehouseId: null,
    selectedBranchId: null,
  }
  assert.deepEqual(buildFilterSummary(summaryBase), [])
  assert.deepEqual(
    buildFilterSummary({ ...summaryBase, searchTerm: 'food', categoryFilter: 'Food', stockFilter: 'low', soldFilter: 'sold', returnedFilter: 'returned' }),
    ['Search: "food"', 'Category: Food', 'Stock: low', 'Sold: sold', 'Returned: returned'],
  )

  // Scope summary: cashier / warehouse keeper / admin selections
  assert.deepEqual(
    buildFilterSummary({
      ...summaryBase,
      scopeFilter: 'BRANCH',
      user: { role: 'CASHIER', branchId: 7 },
      scopeNameMap: { branches: { 7: 'Main Branch' }, warehouses: {} },
    }),
    ['Branch: Main Branch'],
  )
  assert.deepEqual(
    buildFilterSummary({
      ...summaryBase,
      scopeFilter: 'WAREHOUSE',
      user: { role: 'WAREHOUSE_KEEPER', warehouseId: 3 },
      scopeNameMap: { branches: {}, warehouses: {} },
    }),
    ['Warehouse: ID 3'],
  )
  assert.deepEqual(
    buildFilterSummary({
      ...summaryBase,
      scopeFilter: 'WAREHOUSE',
      user: { role: 'ADMIN' },
      selectedWarehouseId: 9,
      scopeNameMap: { branches: {}, warehouses: { 9: 'North WH' } },
    }),
    ['Warehouse: North WH'],
  )
  assert.deepEqual(
    buildFilterSummary({ ...summaryBase, scopeFilter: 'BRANCH', user: { role: 'ADMIN' } }),
    ['All Branches'],
  )

  // getScopeDisplayName: known names and fallbacks
  const scopeNameMap = { branches: { 1: 'Main Branch' }, warehouses: { 2: 'Main Warehouse' } }
  assert.equal(getScopeDisplayName({ scopeType: 'BRANCH', scopeId: 1 }, scopeNameMap), 'Main Branch')
  assert.equal(getScopeDisplayName({ scopeType: 'BRANCH', scopeId: 99 }, scopeNameMap), 'Branch 99')
  assert.equal(getScopeDisplayName({ scopeType: 'WAREHOUSE', scopeId: 2 }, scopeNameMap), 'Main Warehouse')
  assert.equal(getScopeDisplayName({ scopeType: 'WAREHOUSE', scopeId: 99 }, scopeNameMap), 'Warehouse 99')

  console.log('Inventory filter checks passed')
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
