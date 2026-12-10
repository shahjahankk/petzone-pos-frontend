const assert = require('node:assert/strict')

const main = async () => {
  const {
    OPEN_PO_STATUSES,
    isOpenPoStatus,
    emptyItem,
    getInitialPurchaseOrderFormData,
    buildPurchaseOrderPayload,
    formatMoney,
  } = await import('../app/dashboard/purchase-orders/purchaseOrderHelpers.mjs')

  assert.deepEqual([...OPEN_PO_STATUSES].sort(), ['ORDERED', 'PENDING'])
  assert.equal(isOpenPoStatus('pending'), true)
  assert.equal(isOpenPoStatus(' Ordered '), true)
  assert.equal(isOpenPoStatus('COMPLETED'), false)
  assert.equal(isOpenPoStatus(null), false)

  assert.deepEqual(emptyItem(), {
    inventoryItemId: null,
    itemName: '',
    itemSku: '',
    itemBarcode: '',
    itemCategory: 'General',
    itemDescription: '',
    quantityOrdered: 1,
    unitPrice: 0,
    sellingPrice: null,
    notes: '',
  })

  const cashier = getInitialPurchaseOrderFormData({
    user: { role: 'CASHIER', branchId: 7 },
    filters: {},
  })
  assert.equal(cashier.scopeType, 'BRANCH')
  assert.equal(cashier.scopeId, 7)
  assert.equal(cashier.paymentMethod, 'CREDIT')
  assert.equal(cashier.paidAmount, 0)
  assert.equal(cashier.items.length, 1)
  assert.match(cashier.orderDate, /^\d{4}-\d{2}-\d{2}$/)

  const warehouse = getInitialPurchaseOrderFormData({
    user: { role: 'WAREHOUSE_KEEPER', warehouseId: 3 },
    filters: {},
  })
  assert.equal(warehouse.scopeType, 'WAREHOUSE')
  assert.equal(warehouse.scopeId, 3)

  const admin = getInitialPurchaseOrderFormData({
    user: { role: 'ADMIN' },
    filters: { scopeType: 'BRANCH', scopeId: '5' },
  })
  assert.equal(admin.scopeType, 'BRANCH')
  assert.equal(admin.scopeId, 5)

  const adminNoFilter = getInitialPurchaseOrderFormData({
    user: { role: 'ADMIN' },
    filters: {},
  })
  assert.equal(adminNoFilter.scopeType, '')
  assert.equal(adminNoFilter.scopeId, '')

  const formData = {
    supplierId: 1,
    scopeType: 'BRANCH',
    scopeId: 2,
    items: [
      { inventoryItemId: 10, quantityOrdered: 3, unitPrice: 2.5 },
      { inventoryItemId: null, quantityOrdered: '2', unitPrice: '4' },
    ],
  }
  const payload = buildPurchaseOrderPayload(formData, 15.5)
  assert.equal(payload.totalAmount, 15.5)
  assert.equal(payload.items[0].totalPrice, 7.5)
  assert.equal(payload.items[0].inventoryItemId, 10)
  assert.equal(payload.items[1].totalPrice, 8)
  assert.equal(payload.items[1].inventoryItemId, null)

  assert.equal(formatMoney(12.345), '12.35')
  assert.equal(formatMoney(null), '0.00')
  assert.equal(formatMoney('not-a-number'), 'NaN')

  console.log('Purchase order helper tests passed')
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
