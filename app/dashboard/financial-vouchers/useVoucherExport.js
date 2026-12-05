'use client'
import { useState } from 'react'
import api from '../../../utils/axios'
import {
  buildExportFilters,
  filterVouchersForExport,
  buildExportFilename,
  buildVoucherCsv,
  buildVoucherExcel,
  buildVoucherPdfHtml,
} from './financialVoucherHelpers.mjs'

const downloadFile = (content, type, filename) => {
  const blob = new Blob([content], { type })
  const url = window.URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  window.URL.revokeObjectURL(url)
}

export const useVoucherExport = (filters) => {
  const [reportFilters, setReportFilters] = useState({
    type: 'all',
    date: null,
    month: null,
    year: null,
    scopeType: 'all',
    scopeId: 'all'
  })
  const [exportAnchorEl, setExportAnchorEl] = useState(null)
  const [isExporting, setIsExporting] = useState(false)
  const [exportError, setExportError] = useState('')

  const handleExportClick = (event) => {
    setExportAnchorEl(event.currentTarget)
  }

  const handleExportClose = () => {
    setExportAnchorEl(null)
  }

  const handleExport = async (exportFormat) => {
    setIsExporting(true)
    setExportError('')
    try {
      const exportFilters = buildExportFilters(filters)
      const allVouchers = []
      let page = 1
      let totalPages = 1

      while (page <= totalPages) {
        const response = await api.get('/financial-vouchers', {
          params: { ...exportFilters, page },
        })
        if (!Array.isArray(response.data.data)) {
          throw new Error('The server returned an invalid voucher export response')
        }
        allVouchers.push(...response.data.data)
        totalPages = Number(response.data.pagination?.pages)
        if (!Number.isInteger(totalPages) || totalPages < 0) {
          throw new Error('The server did not return valid voucher pagination details')
        }
        page += 1
      }

      const filteredVouchers = filterVouchersForExport(allVouchers, reportFilters, filters)
      const filename = buildExportFilename(reportFilters, filters)

      if (exportFormat === 'csv') {
        downloadFile(buildVoucherCsv(filteredVouchers), 'text/csv;charset=utf-8;', `${filename}.csv`)
      } else if (exportFormat === 'excel') {
        downloadFile(buildVoucherExcel(filteredVouchers), 'application/vnd.ms-excel', `${filename}.xls`)
      } else if (exportFormat === 'pdf') {
        downloadFile(buildVoucherPdfHtml(filteredVouchers), 'text/html', `${filename}.html`)
      }
    } catch (error) {
      setExportError(
        error.response?.data?.message ||
        error.response?.data?.error ||
        error.message ||
        'Failed to export financial vouchers'
      )
    } finally {
      setIsExporting(false)
      handleExportClose()
    }
  }

  return {
    reportFilters,
    setReportFilters,
    exportAnchorEl,
    isExporting,
    exportError,
    setExportError,
    handleExportClick,
    handleExportClose,
    handleExport,
  }
}
