export const OPEN_PO_STATUSES = new Set(['PENDING', 'ORDERED'])

export const isOpenPoStatus = (status) => OPEN_PO_STATUSES.has(String(status || '').trim().toUpperCase())

export const emptyItem = () => ({
  inventoryItemId: null,
  itemName: '',
  itemSku: '',
  itemBarcode: '',
  itemCategory: 'General',
  itemDescription: '',
  quantityOrdered: 1,
  unitPrice: 0,
  sellingPrice: null,
  notes: ''
})

export const getInitialPurchaseOrderFormData = ({ user, filters }) => {
  const adminFromFilters =
    user?.role === 'ADMIN' &&
    filters?.scopeType &&
    filters?.scopeId !== '' &&
    filters?.scopeId != null
      ? { scopeType: filters.scopeType, scopeId: Number(filters.scopeId) }
      : null
  return {
    supplierId: '',
    scopeType: adminFromFilters
      ? adminFromFilters.scopeType
      : user?.role === 'CASHIER'
        ? 'BRANCH'
        : user?.role === 'WAREHOUSE_KEEPER'
          ? 'WAREHOUSE'
          : '',
    scopeId: adminFromFilters
      ? adminFromFilters.scopeId
      : user?.role === 'CASHIER'
        ? user?.branchId
        : user?.role === 'WAREHOUSE_KEEPER'
          ? user?.warehouseId
          : '',
    orderDate: new Date().toISOString().split('T')[0],
    expectedDelivery: '',
    paymentMethod: 'CREDIT',
    paidAmount: 0,
    notes: '',
    items: [emptyItem()],
  }
}

export const buildPurchaseOrderPayload = (formData, totalAmount) => ({
  ...formData,
  totalAmount,
  items: (formData.items || []).map(item => ({
    ...item,
    totalPrice: item.quantityOrdered * item.unitPrice,
    inventoryItemId: item.inventoryItemId ?? null
  }))
})

export const formatMoney = (value) => parseFloat(value || 0).toFixed(2)