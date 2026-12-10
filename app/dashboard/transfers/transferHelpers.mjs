export const getStatusColor = (status) => {
  const colors = {
    // Database status values (lowercase)
    'pending': 'warning',
    'approved': 'info',
    'shipped': 'primary',
    'delivered': 'success',
    'cancelled': 'error',
    // Frontend status values (uppercase)
    'PENDING': 'warning',
    'APPROVED': 'info',
    'IN_TRANSIT': 'primary',
    'COMPLETED': 'success',
    'REJECTED': 'error',
    'CANCELLED': 'default'
  }
  return colors[status] || 'default'
}

export const getTransferTypeDisplay = (type) => {
  // Handle null, undefined, or empty values
  if (!type || type === '' || type === 'null' || type === 'undefined') {
    return 'Unknown';
  }

  const types = {
    // Full format values
    'BRANCH_TO_BRANCH': 'Branch → Branch',
    'WAREHOUSE_TO_WAREHOUSE': 'Warehouse → Warehouse',
    'BRANCH_TO_WAREHOUSE': 'Branch → Warehouse',
    'WAREHOUSE_TO_BRANCH': 'Warehouse → Branch',
    // Simple format values
    'BRANCH': 'Branch Transfer',
    'WAREHOUSE': 'Warehouse Transfer',
    // Lowercase variants
    'branch_to_branch': 'Branch → Branch',
    'warehouse_to_warehouse': 'Warehouse → Warehouse',
    'branch_to_warehouse': 'Branch → Warehouse',
    'warehouse_to_branch': 'Warehouse → Branch',
    'branch': 'Branch Transfer',
    'warehouse': 'Warehouse Transfer'
  }

  return types[type] || `Unknown (${type})`;
}

export const transformInventoryItems = (items) => {
  return items.map(item => ({
    ...item,
    currentStock: item.current_stock ?? item.currentStock ?? 0,
    sellingPrice: item.selling_price ?? item.sellingPrice ?? item.price ?? 0,
    name: item.name || item.item_name,
    id: item.id || item.inventory_item_id
  }))
}

export const transformWarehouses = (warehouses) => {
  return warehouses.map(warehouse => ({
    ...warehouse,
    name: warehouse.name || warehouse.warehouse_name,
    id: warehouse.id || warehouse.warehouse_id
  }))
}

export const buildTransferRequest = ({ newTransfer, currentUserRole, transferSettings, currentBranchId, currentWarehouseId }) => {
  // Role-based validation
  if (currentUserRole === 'CASHIER') {
    if (!transferSettings?.allowBranchTransfers) {
      throw new Error('Branch transfers are not enabled by admin')
    }
    if (!newTransfer.toBranchId) {
      throw new Error('Destination branch is required')
    }
    // For cashiers, fromBranchId is not set in the form (disabled field)
    // We validate that they can only transfer from their current branch
    if (newTransfer.fromBranchId && newTransfer.fromBranchId !== currentBranchId) {
      throw new Error('You can only transfer from your own branch')
    }
  } else if (currentUserRole === 'WAREHOUSE_KEEPER') {
    if (!transferSettings?.allowWarehouseTransfers) {
      throw new Error('Warehouse transfers are not enabled by admin')
    }
    if (!newTransfer.toWarehouseId) {
      throw new Error('Destination warehouse is required')
    }
    // For warehouse keepers, fromWarehouseId is not set in the form (disabled field)
    // We validate that they can only transfer from their current warehouse
    if (newTransfer.fromWarehouseId && newTransfer.fromWarehouseId !== currentWarehouseId) {
      throw new Error('You can only transfer from your own warehouse')
    }
    // Additional validation: ensure currentWarehouseId is available
    if (!currentWarehouseId) {
      throw new Error('Warehouse keeper must be assigned to a warehouse')
    }
  } else if (currentUserRole === 'ADMIN') {
    if (newTransfer.transferType === 'WAREHOUSE') {
      if (!newTransfer.fromWarehouseId || !newTransfer.toWarehouseId) {
        throw new Error('Both source and destination warehouses are required')
      }
    } else if (newTransfer.transferType === 'BRANCH') {
      if (!newTransfer.fromBranchId || !newTransfer.toBranchId) {
        throw new Error('Both source and destination branches are required')
      }
    }
  }

  // Common validation
  if (newTransfer.items.length === 0) {
    throw new Error('At least one item is required')
  }

  const parseIdOrThrow = (value, label) => {
    const parsed = Number(value)
    if (!Number.isFinite(parsed) || parsed <= 0) {
      throw new Error(`${label} is missing or invalid`)
    }
    return parsed
  }

  const parseQuantityOrThrow = (value, label) => {
    const parsed = Number(value)
    if (!Number.isFinite(parsed) || parsed <= 0) {
      throw new Error(`${label} must be greater than 0`)
    }
    return parsed
  }

  // Prepare transfer data with correct backend format
  let transferData = {
    items: newTransfer.items.map((item, index) => ({
      inventoryItemId: parseIdOrThrow(item.inventoryItemId, `Item #${index + 1}`),
      quantityRequested: parseQuantityOrThrow(item.quantity, `Quantity for item #${index + 1}`)
    })),
    notes: newTransfer.notes
  }

  // Add role-specific data with correct scope format
  if (currentUserRole === 'CASHIER') {
    transferData = {
      ...transferData,
      transferType: 'BRANCH_TO_BRANCH',
      fromScopeType: 'BRANCH',
      fromScopeId: parseIdOrThrow(currentBranchId, 'Source branch'),
      fromBranchId: parseIdOrThrow(currentBranchId, 'Source branch'),
      toScopeType: 'BRANCH',
      toScopeId: parseIdOrThrow(newTransfer.toBranchId, 'Destination branch'),
      toBranchId: parseIdOrThrow(newTransfer.toBranchId, 'Destination branch')
    }
  } else if (currentUserRole === 'WAREHOUSE_KEEPER') {
    transferData = {
      ...transferData,
      transferType: 'WAREHOUSE_TO_WAREHOUSE',
      fromScopeType: 'WAREHOUSE',
      fromScopeId: parseIdOrThrow(currentWarehouseId, 'Source warehouse'),
      fromWarehouseId: parseIdOrThrow(currentWarehouseId, 'Source warehouse'),
      toScopeType: 'WAREHOUSE',
      toScopeId: parseIdOrThrow(newTransfer.toWarehouseId, 'Destination warehouse'),
      toWarehouseId: parseIdOrThrow(newTransfer.toWarehouseId, 'Destination warehouse')
    }
  } else if (currentUserRole === 'ADMIN') {
    if (newTransfer.transferType === 'WAREHOUSE') {
      transferData = {
        ...transferData,
        transferType: 'WAREHOUSE_TO_WAREHOUSE',
        fromScopeType: 'WAREHOUSE',
        fromScopeId: parseIdOrThrow(newTransfer.fromWarehouseId, 'Source warehouse'),
        fromWarehouseId: parseIdOrThrow(newTransfer.fromWarehouseId, 'Source warehouse'),
        toScopeType: 'WAREHOUSE',
        toScopeId: parseIdOrThrow(newTransfer.toWarehouseId, 'Destination warehouse'),
        toWarehouseId: parseIdOrThrow(newTransfer.toWarehouseId, 'Destination warehouse')
      }
    } else {
      transferData = {
        ...transferData,
        transferType: 'BRANCH_TO_BRANCH',
        fromScopeType: 'BRANCH',
        fromScopeId: parseIdOrThrow(newTransfer.fromBranchId, 'Source branch'),
        fromBranchId: parseIdOrThrow(newTransfer.fromBranchId, 'Source branch'),
        toScopeType: 'BRANCH',
        toScopeId: parseIdOrThrow(newTransfer.toBranchId, 'Destination branch'),
        toBranchId: parseIdOrThrow(newTransfer.toBranchId, 'Destination branch')
      }
    }
  }

  return transferData
}
