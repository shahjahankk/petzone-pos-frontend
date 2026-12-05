export const normalizeQuantity = (value, fallback = 1) => {
  const parsedValue = parseFloat(value)
  const parsedFallback = parseFloat(fallback)
  const quantity = Number.isFinite(parsedValue) && parsedValue > 0
    ? parsedValue
    : Number.isFinite(parsedFallback) && parsedFallback > 0
      ? parsedFallback
      : 1
  return Math.max(0.01, Math.round(quantity * 100) / 100)
}

export const readQuantityInput = (input, fallback = 1) => {
  const quantity = normalizeQuantity(input?.value, fallback)
  if (input) input.value = quantity
  return quantity
}

export const createEmptyTabState = (overrides = {}) => ({
  cart: [],
  customerName: '',
  customerPhone: '',
  paymentMethod: 'CASH',
  paymentAmount: '',
  creditAmount: '',
  isPartialPayment: false,
  isFullyCredit: false,
  isBalancePayment: false,
  outstandingPayments: [],
  selectedOutstandingPayments: [],
  settlementPaymentAmount: '',
  settlementCreditAmount: '',
  isSettlementPartial: false,
  isSettlementFullyCredit: false,
  showSettlementOptions: false,
  taxRate: 0,
  totalDiscount: 0,
  notes: '',
  saleDate: '',
  ...overrides
})
