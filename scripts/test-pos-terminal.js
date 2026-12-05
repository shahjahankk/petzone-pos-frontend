const assert = require('node:assert/strict')

const main = async () => {
  const {
    normalizeQuantity,
    readQuantityInput,
    createEmptyTabState,
  } = await import('../utils/posTerminalHelpers.mjs')

  // normalizeQuantity: normal values
  assert.equal(normalizeQuantity('100'), 100)
  assert.equal(normalizeQuantity(2), 2)
  assert.equal(normalizeQuantity(0.5), 0.5)
  assert.equal(normalizeQuantity('2.345'), 2.35)

  // normalizeQuantity: rounding to two decimals (half-up via Math.round)
  assert.equal(normalizeQuantity('1.006'), 1.01)
  assert.equal(normalizeQuantity('1.004'), 1)
  assert.equal(normalizeQuantity('0.999'), 1)
  assert.equal(normalizeQuantity(3.3333), 3.33)

  // normalizeQuantity: minimum quantity is 0.01
  assert.equal(normalizeQuantity('0.001'), 0.01)
  assert.equal(normalizeQuantity('0.001', 1), 0.01)
  assert.equal(normalizeQuantity(0.01), 0.01)

  // normalizeQuantity: invalid / non-positive input falls back
  assert.equal(normalizeQuantity('abc', 1), 1)
  assert.equal(normalizeQuantity('', 3), 3)
  assert.equal(normalizeQuantity(null, 2), 2)
  assert.equal(normalizeQuantity(undefined, 2), 2)
  assert.equal(normalizeQuantity(0, 5), 5)
  assert.equal(normalizeQuantity('-4', 7), 7)
  assert.equal(normalizeQuantity(NaN, 4), 4)

  // normalizeQuantity: invalid fallback also falls back to 1
  assert.equal(normalizeQuantity('abc', 'bad'), 1)
  assert.equal(normalizeQuantity('abc', 0), 1)
  assert.equal(normalizeQuantity('abc', -2), 1)

  // normalizeQuantity: numeric strings with whitespace
  assert.equal(normalizeQuantity(' 12.5 ', 1), 12.5)

  // readQuantityInput: writes the normalized value back to the input
  const input = { value: '0.005' }
  assert.equal(readQuantityInput(input, 1), 0.01)
  assert.equal(input.value, 0.01)

  const emptyInput = { value: '' }
  assert.equal(readQuantityInput(emptyInput, 3), 3)
  assert.equal(emptyInput.value, 3)

  const numericInput = { value: 2.675 }
  assert.equal(readQuantityInput(numericInput), 2.68)
  assert.equal(numericInput.value, 2.68)

  // readQuantityInput: tolerates a missing input object
  assert.equal(readQuantityInput(null, 4), 4)
  assert.equal(readQuantityInput(undefined), 1)

  // createEmptyTabState: stable defaults
  const empty = createEmptyTabState()
  assert.deepEqual(empty.cart, [])
  assert.equal(empty.customerName, '')
  assert.equal(empty.customerPhone, '')
  assert.equal(empty.paymentMethod, 'CASH')
  assert.equal(empty.paymentAmount, '')
  assert.equal(empty.creditAmount, '')
  assert.equal(empty.isPartialPayment, false)
  assert.equal(empty.isFullyCredit, false)
  assert.equal(empty.isBalancePayment, false)
  assert.deepEqual(empty.outstandingPayments, [])
  assert.deepEqual(empty.selectedOutstandingPayments, [])
  assert.equal(empty.settlementPaymentAmount, '')
  assert.equal(empty.settlementCreditAmount, '')
  assert.equal(empty.isSettlementPartial, false)
  assert.equal(empty.isSettlementFullyCredit, false)
  assert.equal(empty.showSettlementOptions, false)
  assert.equal(empty.taxRate, 0)
  assert.equal(empty.totalDiscount, 0)
  assert.equal(empty.notes, '')
  assert.equal(empty.saleDate, '')

  // createEmptyTabState: overrides are applied without mutating defaults
  const overridden = createEmptyTabState({ notes: 'hello', paymentMethod: 'CARD' })
  assert.equal(overridden.notes, 'hello')
  assert.equal(overridden.paymentMethod, 'CARD')
  assert.equal(overridden.customerName, '')
  assert.equal(createEmptyTabState().notes, '')

  // createEmptyTabState: each call yields fresh arrays
  const first = createEmptyTabState()
  const second = createEmptyTabState()
  assert.notEqual(first.cart, second.cart)
  assert.notEqual(first.outstandingPayments, second.outstandingPayments)

  console.log('POS terminal checks passed')
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
