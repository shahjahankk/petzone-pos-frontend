const assert = require('node:assert/strict')

const main = async () => {
  const {
    getStatusColor,
    getTransferTypeDisplay,
    transformInventoryItems,
    transformWarehouses,
    buildTransferRequest,
  } = await import('../app/dashboard/transfers/transferHelpers.mjs')

  assert.equal(getStatusColor('pending'), 'warning')
  assert.equal(getStatusColor('APPROVED'), 'info')
  assert.equal(getStatusColor('IN_TRANSIT'), 'primary')
  assert.equal(getStatusColor('COMPLETED'), 'success')
  assert.equal(getStatusColor('UNKNOWN'), 'default')
  assert.equal(getTransferTypeDisplay('BRANCH_TO_BRANCH'), 'Branch → Branch')
  assert.equal(getTransferTypeDisplay('warehouse'), 'Warehouse Transfer')
  assert.equal(getTransferTypeDisplay(''), 'Unknown')
  assert.equal(getTransferTypeDisplay('CUSTOM'), 'Unknown (CUSTOM)')

  assert.deepEqual(
    transformInventoryItems([
      { id: 1, item_name: 'Food', current_stock: 4, selling_price: 10 },
      { inventory_item_id: 2, name: 'Toy', currentStock: 3, price: 5 },
    ]),
    [
      { id: 1, item_name: 'Food', current_stock: 4, selling_price: 10, currentStock: 4, sellingPrice: 10, name: 'Food' },
      { inventory_item_id: 2, name: 'Toy', currentStock: 3, price: 5, sellingPrice: 5, id: 2 },
    ],
  )
  assert.deepEqual(
    transformWarehouses([
      { id: 1, warehouse_name: 'Main' },
      { warehouse_id: 2, name: 'Backup' },
    ]),
    [
      { id: 1, warehouse_name: 'Main', name: 'Main' },
      { warehouse_id: 2, name: 'Backup', id: 2 },
    ],
  )

  const items = [{ inventoryItemId: '11', quantity: '2' }]
  const cashierRequest = buildTransferRequest({
    newTransfer: { items, notes: 'note', toBranchId: '8' },
    currentUserRole: 'CASHIER',
    transferSettings: { allowBranchTransfers: true },
    currentBranchId: 3,
  })
  assert.deepEqual(cashierRequest, {
    items: [{ inventoryItemId: 11, quantityRequested: 2 }],
    notes: 'note',
    transferType: 'BRANCH_TO_BRANCH',
    fromScopeType: 'BRANCH',
    fromScopeId: 3,
    fromBranchId: 3,
    toScopeType: 'BRANCH',
    toScopeId: 8,
    toBranchId: 8,
  })

  assert.throws(
    () => buildTransferRequest({
      newTransfer: { items, toBranchId: '8' },
      currentUserRole: 'CASHIER',
      transferSettings: { allowBranchTransfers: false },
      currentBranchId: 3,
    }),
    /not enabled by admin/,
  )
  assert.throws(
    () => buildTransferRequest({
      newTransfer: { items },
      currentUserRole: 'CASHIER',
      transferSettings: { allowBranchTransfers: true },
      currentBranchId: 3,
    }),
    /Destination branch is required/,
  )
  assert.throws(
    () => buildTransferRequest({
      newTransfer: { items, fromBranchId: 4, toBranchId: '8' },
      currentUserRole: 'CASHIER',
      transferSettings: { allowBranchTransfers: true },
      currentBranchId: 3,
    }),
    /only transfer from your own branch/,
  )

  const warehouseRequest = buildTransferRequest({
    newTransfer: { items, notes: '', toWarehouseId: '9' },
    currentUserRole: 'WAREHOUSE_KEEPER',
    transferSettings: { allowWarehouseTransfers: true },
    currentWarehouseId: 5,
  })
  assert.equal(warehouseRequest.transferType, 'WAREHOUSE_TO_WAREHOUSE')
  assert.equal(warehouseRequest.fromScopeId, 5)
  assert.equal(warehouseRequest.toScopeId, 9)

  assert.throws(
    () => buildTransferRequest({
      newTransfer: { items },
      currentUserRole: 'WAREHOUSE_KEEPER',
      transferSettings: { allowWarehouseTransfers: true },
      currentWarehouseId: 5,
    }),
    /Destination warehouse is required/,
  )
  assert.throws(
    () => buildTransferRequest({
      newTransfer: { items, toWarehouseId: '9' },
      currentUserRole: 'WAREHOUSE_KEEPER',
      transferSettings: { allowWarehouseTransfers: true },
      currentWarehouseId: null,
    }),
    /must be assigned to a warehouse/,
  )

  const adminWarehouseRequest = buildTransferRequest({
    newTransfer: { items, notes: '', transferType: 'WAREHOUSE', fromWarehouseId: '1', toWarehouseId: '2' },
    currentUserRole: 'ADMIN',
  })
  assert.equal(adminWarehouseRequest.transferType, 'WAREHOUSE_TO_WAREHOUSE')
  assert.equal(adminWarehouseRequest.fromWarehouseId, 1)
  assert.equal(adminWarehouseRequest.toWarehouseId, 2)

  const adminBranchRequest = buildTransferRequest({
    newTransfer: { items, notes: '', transferType: 'BRANCH', fromBranchId: '1', toBranchId: '2' },
    currentUserRole: 'ADMIN',
  })
  assert.equal(adminBranchRequest.transferType, 'BRANCH_TO_BRANCH')
  assert.equal(adminBranchRequest.fromBranchId, 1)
  assert.equal(adminBranchRequest.toBranchId, 2)

  assert.throws(
    () => buildTransferRequest({
      newTransfer: { items, transferType: 'WAREHOUSE' },
      currentUserRole: 'ADMIN',
    }),
    /Both source and destination warehouses are required/,
  )
  assert.throws(
    () => buildTransferRequest({
      newTransfer: { items: [] },
      currentUserRole: 'ADMIN',
    }),
    /At least one item is required/,
  )
  assert.throws(
    () => buildTransferRequest({
      newTransfer: { items: [{ inventoryItemId: '', quantity: '1' }], transferType: 'BRANCH', fromBranchId: '1', toBranchId: '2' },
      currentUserRole: 'ADMIN',
    }),
    /Item #1 is missing or invalid/,
  )
  assert.throws(
    () => buildTransferRequest({
      newTransfer: { items: [{ inventoryItemId: '1', quantity: '0' }], transferType: 'BRANCH', fromBranchId: '1', toBranchId: '2' },
      currentUserRole: 'ADMIN',
    }),
    /Quantity for item #1 must be greater than 0/,
  )

  console.log('Transfers helper tests passed')
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
