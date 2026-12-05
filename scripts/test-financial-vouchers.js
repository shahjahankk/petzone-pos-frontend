const assert = require('node:assert/strict')

const main = async () => {
  const {
    formatDate,
    formatCurrency,
    getStatusColor,
    getTypeColor,
    getDefaultScope,
    buildFormDataFromVoucher,
    applyRoleScope,
    validateVoucherForm,
    buildExportFilters,
    filterVouchersForExport,
    buildExportFilename,
    buildVoucherCsv,
    buildVoucherExcel,
    buildVoucherPdfHtml,
  } = await import('../app/dashboard/financial-vouchers/financialVoucherHelpers.mjs')

  const localIso = (date) => {
    const pad = (value) => String(value).padStart(2, '0')
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}:00`
  }

  assert.equal(formatDate(null), 'N/A')
  assert.equal(formatDate('not-a-date'), 'N/A')
  assert.equal(formatDate(localIso(new Date(2026, 0, 15, 10, 30)), 'yyyy-MM-dd'), '2026-01-15')
  assert.equal(formatCurrency(1234.5), '1,234.50')
  assert.equal(getStatusColor('APPROVED'), 'success')
  assert.equal(getStatusColor('REJECTED'), 'error')
  assert.equal(getStatusColor('PENDING'), 'warning')
  assert.equal(getStatusColor('OTHER'), 'default')
  assert.equal(getTypeColor('INCOME'), 'success')
  assert.equal(getTypeColor('EXPENSE'), 'error')
  assert.equal(getTypeColor('TRANSFER'), 'info')
  assert.equal(getTypeColor('OTHER'), 'default')

  assert.deepEqual(getDefaultScope({ role: 'ADMIN' }), { scopeType: '', scopeId: '' })
  assert.deepEqual(
    getDefaultScope({ role: 'CASHIER', branchId: 7 }),
    { scopeType: 'BRANCH', scopeId: '7' },
  )
  assert.deepEqual(
    getDefaultScope({ role: 'WAREHOUSE_KEEPER', warehouseId: 3 }),
    { scopeType: 'WAREHOUSE', scopeId: '3' },
  )
  assert.deepEqual(
    getDefaultScope({ role: 'ADMIN', scopeType: 'BRANCH', scopeId: '5', isSimulated: true }),
    { scopeType: 'BRANCH', scopeId: '5' },
  )

  assert.deepEqual(
    buildFormDataFromVoucher({
      id: 4,
      type: 'EXPENSE',
      categoryId: 9,
      categoryName: 'Rent',
      category: 'Legacy',
      paymentMethod: 'BANK',
      amount: 100.5,
      description: 'Office rent',
      reference: 'INV-1',
      scopeType: 'BRANCH',
      scopeId: 2,
      notes: 'Paid',
    }),
    {
      type: 'EXPENSE',
      categoryId: '9',
      category: 'Rent',
      paymentMethod: 'BANK',
      amount: '100.5',
      description: 'Office rent',
      reference: 'INV-1',
      scopeType: 'BRANCH',
      scopeId: 2,
      notes: 'Paid',
    },
  )

  const form = {
    type: 'INCOME',
    categoryId: '',
    category: '',
    paymentMethod: '',
    amount: '',
    scopeType: '',
    scopeId: '',
  }
  assert.deepEqual(
    applyRoleScope({ ...form, amount: 12 }, { role: 'CASHIER', branchId: 7 }),
    { ...form, amount: 12, scopeType: 'BRANCH', scopeId: '7' },
  )
  assert.deepEqual(
    applyRoleScope({ ...form, amount: 12 }, { role: 'ADMIN' }),
    { ...form, amount: 12 },
  )

  assert.deepEqual(
    validateVoucherForm({ ...form, amount: '0' }, { role: 'ADMIN' }),
    {
      category: 'Category is required',
      paymentMethod: 'Payment method is required',
      amount: 'Amount must be greater than 0',
      scopeType: 'Scope type is required',
      scopeId: 'Scope ID is required',
    },
  )
  assert.deepEqual(
    validateVoucherForm({ ...form, categoryId: '1', paymentMethod: 'CASH', amount: '10', scopeType: 'BRANCH', scopeId: '2' }, { role: 'ADMIN' }),
    {},
  )

  const baseFilters = {
    type: '',
    categoryId: '',
    category: '',
    paymentMethod: '',
    scopeType: '',
    scopeId: '',
    status: '',
    search: '',
    dateFrom: null,
    dateTo: null,
    page: 2,
    limit: 10,
  }
  assert.deepEqual(buildExportFilters(baseFilters), { ...baseFilters, page: 1, limit: 500 })

  const datedFilters = { ...baseFilters, dateFrom: new Date(2026, 0, 15), dateTo: new Date(2026, 0, 31) }
  const exportFilters = buildExportFilters(datedFilters)
  assert.equal(exportFilters.dateFrom, '2026-01-15')
  assert.equal(exportFilters.dateTo, '2026-01-31')
  assert.equal(exportFilters.page, 1)
  assert.equal(exportFilters.limit, 500)

  const vouchers = [
    { id: 1, createdAt: localIso(new Date(2026, 0, 15, 10)), scopeType: 'BRANCH', scopeId: 1 },
    { id: 2, createdAt: localIso(new Date(2026, 0, 20, 9)), scopeType: 'WAREHOUSE', scopeId: 2 },
    { id: 3, createdAt: localIso(new Date(2026, 1, 2, 8)), scopeType: 'BRANCH', scopeId: 2 },
  ]
  const reportBase = { type: 'all', date: null, month: null, year: null, scopeType: 'all', scopeId: 'all' }
  const ids = (list) => list.map(voucher => voucher.id)

  assert.deepEqual(ids(filterVouchersForExport(vouchers, reportBase, baseFilters)), [1, 2, 3])
  assert.deepEqual(
    ids(filterVouchersForExport(vouchers, { ...reportBase, type: 'daily', date: new Date(2026, 0, 15) }, baseFilters)),
    [1],
  )
  assert.deepEqual(
    ids(filterVouchersForExport(vouchers, { ...reportBase, type: 'monthly', month: 1, year: 2026 }, baseFilters)),
    [1, 2],
  )
  assert.deepEqual(
    ids(filterVouchersForExport(vouchers, { ...reportBase, type: 'branch', scopeType: 'BRANCH', scopeId: 1 }, baseFilters)),
    [1],
  )
  assert.deepEqual(
    ids(filterVouchersForExport(vouchers, { ...reportBase, type: 'warehouse', scopeType: 'WAREHOUSE', scopeId: 2 }, baseFilters)),
    [2],
  )
  assert.deepEqual(
    ids(filterVouchersForExport(vouchers, reportBase, { ...baseFilters, dateFrom: '2026-01-16' })),
    [2, 3],
  )
  assert.deepEqual(
    ids(filterVouchersForExport(vouchers, reportBase, { ...baseFilters, dateTo: '2026-01-31' })),
    [1, 2],
  )

  const now = new Date(2026, 0, 5, 12)
  assert.equal(buildExportFilename(reportBase, baseFilters, now), 'financial-vouchers-2026-01-05')
  assert.equal(
    buildExportFilename({ ...reportBase, type: 'daily', date: new Date(2026, 0, 15) }, baseFilters, now),
    'financial-vouchers-daily-2026-01-15-2026-01-05',
  )
  assert.equal(
    buildExportFilename({ ...reportBase, type: 'monthly', month: 2, year: 2026 }, baseFilters, now),
    'financial-vouchers-monthly-2026-2-2026-01-05',
  )
  assert.equal(
    buildExportFilename({ ...reportBase, type: 'branch', scopeId: 7 }, baseFilters, now),
    'financial-vouchers-branch-7-2026-01-05',
  )
  assert.equal(
    buildExportFilename({ ...reportBase, type: 'warehouse', scopeId: 9 }, baseFilters, now),
    'financial-vouchers-warehouse-9-2026-01-05',
  )

  const exportRows = [{
    id: 1,
    createdAt: localIso(new Date(2026, 0, 15, 10, 30)),
    voucherNo: 'V-001',
    type: 'INCOME',
    amount: 1234.5,
    scopeType: 'BRANCH',
    scopeId: 2,
    status: 'APPROVED',
    userName: 'Ayesha',
    description: 'Sale, cash',
  }]
  assert.equal(
    buildVoucherCsv(exportRows),
    [
      'Date,Voucher #,Type,Amount,Scope,Status,Created By,Description',
      '"15 Jan 2026","V-001","INCOME","1234.5","BRANCH - 2","APPROVED","Ayesha","Sale, cash"',
    ].join('\n'),
  )
  assert.equal(
    buildVoucherExcel(exportRows),
    [
      'Date\tVoucher #\tType\tAmount\tScope\tStatus\tCreated By\tDescription',
      '15 Jan 2026\tV-001\tINCOME\t1234.5\tBRANCH - 2\tAPPROVED\tAyesha\tSale, cash',
    ].join('\n'),
  )

  const pdf = buildVoucherPdfHtml(exportRows, now)
  assert.match(pdf, /Financial Vouchers Report/)
  assert.match(pdf, /Generated on: 05 Jan 2026 12:00/)
  assert.match(pdf, /Total Records: 1/)
  assert.match(pdf, /<td>15 Jan 2026<\/td>/)
  assert.match(pdf, /<td>1,234.50<\/td>/)
  assert.match(pdf, /Sale, cash/)

  console.log('Financial voucher checks passed')
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
