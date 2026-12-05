import { format } from 'date-fns'

export const formatDate = (dateString, formatStr = 'dd MMM yyyy') => {
  if (!dateString) return 'N/A'
  try {
    const date = new Date(dateString)
    if (isNaN(date.getTime())) return 'N/A'
    return format(date, formatStr)
  } catch (error) {
    return 'N/A'
  }
}

export const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-PK', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(amount)
}

export const getStatusColor = (status) => {
  switch (status) {
    case 'APPROVED': return 'success'
    case 'REJECTED': return 'error'
    case 'PENDING': return 'warning'
    default: return 'default'
  }
}

export const getTypeColor = (type) => {
  switch (type) {
    case 'INCOME': return 'success'
    case 'EXPENSE': return 'error'
    case 'TRANSFER': return 'info'
    default: return 'default'
  }
}

export const getDefaultScope = (user) => {
  if (user.isSimulated && user.scopeType && user.scopeId) {
    return { scopeType: user.scopeType, scopeId: user.scopeId }
  }
  if (user.role === 'CASHIER' && user.branchId) {
    return { scopeType: 'BRANCH', scopeId: String(user.branchId) }
  }
  if (user.role === 'WAREHOUSE_KEEPER' && user.warehouseId) {
    return { scopeType: 'WAREHOUSE', scopeId: String(user.warehouseId) }
  }
  return { scopeType: '', scopeId: '' }
}

export const buildFormDataFromVoucher = (voucher) => ({
  type: voucher.type,
  categoryId: voucher.categoryId ? String(voucher.categoryId) : '',
  category: voucher.categoryName || voucher.category || '',
  paymentMethod: voucher.paymentMethod,
  amount: voucher.amount.toString(),
  description: voucher.description || '',
  reference: voucher.reference || '',
  scopeType: voucher.scopeType,
  scopeId: voucher.scopeId,
  notes: voucher.notes || ''
})

export const applyRoleScope = (submitData, user) => {
  if (user.isSimulated && user.scopeType && user.scopeId) {
    return { ...submitData, scopeType: user.scopeType, scopeId: user.scopeId }
  }
  if (user.role === 'CASHIER' && user.branchId) {
    return { ...submitData, scopeType: 'BRANCH', scopeId: String(user.branchId) }
  }
  if (user.role === 'WAREHOUSE_KEEPER' && user.warehouseId) {
    return { ...submitData, scopeType: 'WAREHOUSE', scopeId: String(user.warehouseId) }
  }
  return submitData
}

export const validateVoucherForm = (formData, user) => {
  const errors = {}

  if (!formData.type) errors.type = 'Type is required'
  if (!formData.categoryId && !formData.category) errors.category = 'Category is required'
  if (!formData.paymentMethod) errors.paymentMethod = 'Payment method is required'
  if (!formData.amount || parseFloat(formData.amount) <= 0) errors.amount = 'Amount must be greater than 0'

  // Only validate scope fields for admins (cashiers and warehouse keepers have auto-filled scope)
  if (user.role === 'ADMIN' && !user.isSimulated) {
    if (!formData.scopeType) errors.scopeType = 'Scope type is required'
    if (!formData.scopeId) errors.scopeId = 'Scope ID is required'
  }

  return errors
}

export const buildExportFilters = (filters) => ({
  ...filters,
  page: 1,
  limit: 500,
  dateFrom: filters.dateFrom instanceof Date ? format(filters.dateFrom, 'yyyy-MM-dd') : filters.dateFrom,
  dateTo: filters.dateTo instanceof Date ? format(filters.dateTo, 'yyyy-MM-dd') : filters.dateTo,
})

export const filterVouchersForExport = (vouchers, reportFilters, filters) => {
  let filteredVouchers = vouchers

  if (reportFilters.type === 'daily' && reportFilters.date) {
    const reportDate = format(reportFilters.date, 'yyyy-MM-dd')
    filteredVouchers = filteredVouchers.filter(voucher =>
      voucher.createdAt && voucher.createdAt.startsWith(reportDate)
    )
  } else if (reportFilters.type === 'monthly' && reportFilters.month && reportFilters.year) {
    filteredVouchers = filteredVouchers.filter(voucher => {
      if (!voucher.createdAt) return false
      const voucherDate = new Date(voucher.createdAt)
      return voucherDate.getMonth() + 1 === reportFilters.month &&
             voucherDate.getFullYear() === reportFilters.year
    })
  } else if (reportFilters.type === 'branch' && reportFilters.scopeType === 'BRANCH' && reportFilters.scopeId !== 'all') {
    filteredVouchers = filteredVouchers.filter(voucher =>
      voucher.scopeType === 'BRANCH' && String(voucher.scopeId) === String(reportFilters.scopeId)
    )
  } else if (reportFilters.type === 'warehouse' && reportFilters.scopeType === 'WAREHOUSE' && reportFilters.scopeId !== 'all') {
    filteredVouchers = filteredVouchers.filter(voucher =>
      voucher.scopeType === 'WAREHOUSE' && String(voucher.scopeId) === String(reportFilters.scopeId)
    )
  }

  if (filters.dateFrom) {
    const from = new Date(filters.dateFrom)
    filteredVouchers = filteredVouchers.filter(voucher => {
      if (!voucher.createdAt) return false
      const d = new Date(voucher.createdAt)
      return d >= from
    })
  }
  if (filters.dateTo) {
    const to = new Date(filters.dateTo)
    filteredVouchers = filteredVouchers.filter(voucher => {
      if (!voucher.createdAt) return false
      const d = new Date(voucher.createdAt)
      return d <= to
    })
  }

  return filteredVouchers
}

export const buildExportFilename = (reportFilters, filters, now = new Date()) => {
  let filename = 'financial-vouchers'
  if (reportFilters.type === 'daily' && reportFilters.date) {
    filename += `-daily-${format(reportFilters.date, 'yyyy-MM-dd')}`
  } else if (reportFilters.type === 'monthly' && reportFilters.month && reportFilters.year) {
    filename += `-monthly-${reportFilters.year}-${reportFilters.month}`
  } else if (reportFilters.type === 'branch' && reportFilters.scopeId !== 'all') {
    filename += `-branch-${reportFilters.scopeId}`
  } else if (reportFilters.type === 'warehouse' && reportFilters.scopeId !== 'all') {
    filename += `-warehouse-${reportFilters.scopeId}`
  }
  filename += `-${format(now, 'yyyy-MM-dd')}`
  return filename
}

const exportHeaders = ['Date', 'Voucher #', 'Type', 'Amount', 'Scope', 'Status', 'Created By', 'Description']

const exportRow = (voucher) => [
  formatDate(voucher.createdAt),
  voucher.voucherNo || 'N/A',
  voucher.type,
  voucher.amount,
  `${voucher.scopeType} - ${voucher.scopeId}`,
  voucher.status,
  voucher.userName || 'N/A',
  voucher.description || 'N/A'
]

export const buildVoucherCsv = (data) => {
  return [
    exportHeaders.join(','),
    ...data.map(voucher => exportRow(voucher).map(field => `"${field}"`).join(','))
  ].join('\n')
}

export const buildVoucherExcel = (data) => {
  return [
    exportHeaders.join('\t'),
    ...data.map(voucher => exportRow(voucher).join('\t'))
  ].join('\n')
}

export const buildVoucherPdfHtml = (data, now = new Date()) => {
  return `
        <!DOCTYPE html>
        <html>
          <head>
            <title>Financial Vouchers Report</title>
            <style>
              body { font-family: Arial, sans-serif; margin: 20px; }
              table { width: 100%; border-collapse: collapse; margin-top: 20px; }
              th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
              th { background-color: #f2f2f2; font-weight: bold; }
              .header { text-align: center; margin-bottom: 20px; }
              .summary { margin-bottom: 20px; }
            </style>
          </head>
          <body>
            <div class="header">
              <h1>Financial Vouchers Report</h1>
              <p>Generated on: ${format(now, 'dd MMM yyyy HH:mm')}</p>
              <p>Total Records: ${data.length}</p>
            </div>
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Voucher #</th>
                  <th>Type</th>
                  <th>Amount</th>
                  <th>Scope</th>
                  <th>Status</th>
                  <th>Created By</th>
                  <th>Description</th>
                </tr>
              </thead>
              <tbody>
                ${data.map(voucher => `
                  <tr>
                    <td>${formatDate(voucher.createdAt)}</td>
                    <td>${voucher.voucherNo || 'N/A'}</td>
                    <td>${voucher.type}</td>
                    <td>${formatCurrency(voucher.amount)}</td>
                    <td>${voucher.scopeType} - ${voucher.scopeId}</td>
                    <td>${voucher.status}</td>
                    <td>${voucher.userName || 'N/A'}</td>
                    <td>${voucher.description || 'N/A'}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </body>
        </html>
      `
}
