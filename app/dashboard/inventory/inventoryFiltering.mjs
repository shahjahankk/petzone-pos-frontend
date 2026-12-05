export const applyClientFilters = (inventory, { stockFilter, soldFilter, returnedFilter }) => {
  const rawInventory = Array.isArray(inventory) ? inventory : []
  let filtered = [...rawInventory]

  if (stockFilter === 'low') {
    filtered = filtered.filter(item => item.currentStock > 0 && item.currentStock <= item.minStockLevel)
  } else if (stockFilter === 'out') {
    filtered = filtered.filter(item => item.currentStock <= 0)
  } else if (stockFilter === 'negative') {
    filtered = filtered.filter(item => item.currentStock < 0)
  } else if (stockFilter === 'high') {
    filtered = filtered.filter(item => item.currentStock > item.maxStockLevel)
  }

  if (soldFilter === 'sold') {
    filtered = filtered.filter(item => item.totalSold > 0)
  } else if (soldFilter === 'not_sold') {
    filtered = filtered.filter(item => item.totalSold === 0)
  }

  if (returnedFilter === 'returned') {
    filtered = filtered.filter(item => item.totalReturned > 0)
  } else if (returnedFilter === 'not_returned') {
    filtered = filtered.filter(item => item.totalReturned === 0)
  }

  return filtered
}

export const buildFilterSummary = ({
  searchTerm,
  categoryFilter,
  stockFilter,
  scopeFilter,
  soldFilter,
  returnedFilter,
  isAdminMode,
  scopeInfo,
  user,
  scopeNameMap,
  selectedWarehouseId,
  selectedBranchId,
}) => {
  const filters = []
  if (searchTerm) filters.push(`Search: "${searchTerm}"`)
  if (categoryFilter !== 'all') filters.push(`Category: ${categoryFilter}`)
  if (stockFilter !== 'all') filters.push(`Stock: ${stockFilter}`)

  if (scopeFilter !== 'all') {
    if (isAdminMode && scopeInfo) {
      filters.push(`Scope: ${scopeInfo.scopeName}`)
    } else if (user?.role === 'CASHIER' && user?.branchId) {
      const branchName = scopeNameMap.branches[user.branchId]
      filters.push(`Branch: ${branchName || `ID ${user.branchId}`}`)
    } else if (user?.role === 'WAREHOUSE_KEEPER' && user?.warehouseId) {
      const warehouseName = scopeNameMap.warehouses[user.warehouseId]
      filters.push(`Warehouse: ${warehouseName || `ID ${user.warehouseId}`}`)
    } else if (scopeFilter === 'WAREHOUSE' && selectedWarehouseId) {
      const warehouseName = scopeNameMap.warehouses[selectedWarehouseId]
      filters.push(`Warehouse: ${warehouseName || `ID ${selectedWarehouseId}`}`)
    } else if (scopeFilter === 'BRANCH' && selectedBranchId) {
      const branchName = scopeNameMap.branches[selectedBranchId]
      filters.push(`Branch: ${branchName || `ID ${selectedBranchId}`}`)
    } else if (scopeFilter === 'WAREHOUSE') {
      filters.push('All Warehouses')
    } else if (scopeFilter === 'BRANCH') {
      filters.push('All Branches')
    }
  }

  if (soldFilter !== 'all') filters.push(`Sold: ${soldFilter}`)
  if (returnedFilter !== 'all') filters.push(`Returned: ${returnedFilter}`)
  return filters
}

export const getScopeDisplayName = (item, scopeNameMap) => {
  if (item.scopeType === 'BRANCH') {
    const branchName = scopeNameMap.branches[item.scopeId]
    return branchName || `Branch ${item.scopeId}`
  }
  const warehouseName = scopeNameMap.warehouses[item.scopeId]
  return warehouseName || `Warehouse ${item.scopeId}`
}
