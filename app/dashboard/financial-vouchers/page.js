'use client'
import React, { useEffect, useState, useMemo, useCallback } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useSearchParams } from 'next/navigation'
import DashboardLayout from '../../../components/layout/DashboardLayout'
import { Box, Alert } from '@mui/material'
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider'
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns'
import {
  fetchFinancialVouchers,
  createFinancialVoucher,
  updateFinancialVoucher,
  approveFinancialVoucher,
  rejectFinancialVoucher,
  deleteFinancialVoucher,
  fetchFinancialVoucherCategories,
  createFinancialVoucherCategory,
  updateFinancialVoucherCategory,
  deleteFinancialVoucherCategory,
  clearError,
  clearSuccess
} from '../../store/slices/financialVoucherSlice'
import api from '../../../utils/axios'
import {
  getDefaultScope,
  buildFormDataFromVoucher,
  applyRoleScope,
  validateVoucherForm,
} from './financialVoucherHelpers.mjs'
import { useVoucherExport } from './useVoucherExport'
import FinancialVouchersHeader from './components/FinancialVouchersHeader'
import ReportExportCard from './components/ReportExportCard'
import VoucherFilters from './components/VoucherFilters'
import VouchersTable from './components/VouchersTable'
import VoucherFormDialog from './components/VoucherFormDialog'
import VoucherCategoryDialog from './components/VoucherCategoryDialog'
import VoucherActionDialog from './components/VoucherActionDialog'

const FinancialVouchersPage = () => {
  const dispatch = useDispatch()

  // Fetch branches
  const fetchBranches = async () => {
    try {
      setLoadingBranches(true)
      const response = await api.get('/branches')
      setBranches(response.data.data || [])
    } catch (error) {
      setBranches([])
    } finally {
      setLoadingBranches(false)
    }
  }

  // Fetch warehouses
  const fetchWarehouses = async () => {
    try {
      setLoadingWarehouses(true)
      const response = await api.get('/warehouses')
      setWarehouses(response.data.data || [])
    } catch (error) {
      setWarehouses([])
    } finally {
      setLoadingWarehouses(false)
    }
  }
  const searchParams = useSearchParams()
  const { user: originalUser } = useSelector((state) => state.auth)
  const { vouchers, categories, categoriesLoading, categoriesError, isLoading, error, success, pagination } = useSelector((state) => state.financialVouchers)

  // URL-based role switching
  const urlParams = useMemo(() => {
    const role = searchParams.get('role')
    const scope = searchParams.get('scope')
    const id = searchParams.get('id')
    return { role, scope, id }
  }, [searchParams])

  // Get effective user based on URL parameters
  const getEffectiveUser = useCallback(() => {
    if (urlParams.role && urlParams.scope && urlParams.id) {
      return {
        ...originalUser,
        role: urlParams.role.toUpperCase(),
        scopeType: urlParams.scope.toUpperCase(),
        scopeId: urlParams.id,
        isSimulated: true
      }
    }
    return originalUser
  }, [originalUser, urlParams])

  const user = useMemo(() => getEffectiveUser(), [getEffectiveUser])

  const totalAmount = useMemo(() => {
    if (!vouchers || !Array.isArray(vouchers)) return 0
    return vouchers.reduce((sum, v) => sum + (Number(v.amount) || 0), 0)
  }, [vouchers])

  const [filters, setFilters] = useState({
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
    page: 1,
    limit: 25
  })

  const {
    reportFilters,
    setReportFilters,
    exportAnchorEl,
    isExporting,
    exportError,
    setExportError,
    handleExportClick,
    handleExportClose,
    handleExport,
  } = useVoucherExport(filters)

  const [formDialog, setFormDialog] = useState({
    open: false,
    mode: 'create', // 'create' or 'edit'
    voucher: null
  })

  const [actionDialog, setActionDialog] = useState({
    open: false,
    action: '', // 'approve', 'reject', 'delete'
    voucher: null,
    notes: '',
    rejectionReason: ''
  })

  const [formData, setFormData] = useState({
    type: '',
    categoryId: '',
    category: '',
    paymentMethod: '',
    amount: '',
    description: '',
    reference: '',
    scopeType: '',
    scopeId: '',
    notes: ''
  })

  const [categoryDialog, setCategoryDialog] = useState({
    open: false,
    id: null,
    name: '',
    type: 'EXPENSE',
    status: 'ACTIVE'
  })

  // State for branches and warehouses
  const [branches, setBranches] = useState([])
  const [warehouses, setWarehouses] = useState([])
  const [loadingBranches, setLoadingBranches] = useState(false)
  const [loadingWarehouses, setLoadingWarehouses] = useState(false)

  const [formErrors, setFormErrors] = useState({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    dispatch(fetchFinancialVoucherCategories(user?.role === 'ADMIN' ? { includeInactive: 'true' } : {}))
  }, [dispatch, user?.role])

  useEffect(() => {
    // Use role-based API call
    if (user.isSimulated && user.scopeType && user.scopeId) {
      // Admin simulating a role - use scope-based endpoint
      const scopeFilters = {
        ...filters,
        scopeType: user.scopeType,
        scopeId: user.scopeId
      }
      dispatch(fetchFinancialVouchers(scopeFilters))
    } else {
      // Regular user - use standard endpoint
      dispatch(fetchFinancialVouchers(filters))
    }
  }, [dispatch, filters, user])

  // Clear success message after 3 seconds
  useEffect(() => {
    if (success) {
      const timer = setTimeout(() => {
        dispatch(clearSuccess())
      }, 3000)
      return () => clearTimeout(timer)
    }
  }, [success, dispatch])

  // Fetch branches and warehouses when form opens
  useEffect(() => {
    if (formDialog.open && user.role === 'ADMIN' && !user.isSimulated) {
      fetchBranches()
      fetchWarehouses()
    }
  }, [formDialog.open, user.role, user.isSimulated])

  // Fetch branches and warehouses for admin users on component load
  useEffect(() => {
    if (user.role === 'ADMIN' && !user.isSimulated) {
      fetchBranches()
      fetchWarehouses()
    }
  }, [user.role, user.isSimulated])

  // Clear error message after 5 seconds
  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => {
        dispatch(clearError())
      }, 5000)
      return () => clearTimeout(timer)
    }
  }, [error, dispatch])

  const handleFilterChange = (field, value) => {
    setFilters(prev => ({
      ...prev,
      [field]: value,
      page: field !== 'page' ? 1 : value // Reset to page 1 when other filters change
    }))
  }

  const handleClearFilters = () => {
    setFilters({
      type: '', category: '', paymentMethod: '', scopeType: '', scopeId: '',
      status: '', search: '', dateFrom: null, dateTo: null, page: 1, limit: 25
    })
  }

  const handleCategoryChange = (categoryId) => {
    const c = filterCategories.find(x => String(x.id) === String(categoryId))
    setFilters(prev => ({ ...prev, categoryId, category: c?.name || '', page: 1 }))
  }

  const handleRefresh = () => {
    // Use role-based API call
    if (user.isSimulated && user.scopeType && user.scopeId) {
      // Admin simulating a role - use scope-based endpoint
      const scopeFilters = {
        ...filters,
        scopeType: user.scopeType,
        scopeId: user.scopeId
      }
      dispatch(fetchFinancialVouchers(scopeFilters))
    } else {
      // Regular user - use standard endpoint
      dispatch(fetchFinancialVouchers(filters))
    }
  }

  const handleCreateVoucher = () => {
    const { scopeType, scopeId } = getDefaultScope(user)

    setFormData({
      type: '',
      categoryId: '',
      category: '',
      paymentMethod: '',
      amount: '',
      description: '',
      reference: '',
      scopeType,
      scopeId,
      notes: ''
    })
    setFormDialog({ open: true, mode: 'create', voucher: null })
  }

  const handleEditVoucher = (voucher) => {
    setFormData(buildFormDataFromVoucher(voucher))
    setFormDialog({ open: true, mode: 'edit', voucher })
  }

  const handleViewVoucher = (voucher) => {
    setFormData(buildFormDataFromVoucher(voucher))
    setFormDialog({ open: true, mode: 'view', voucher })
  }

  const handleAction = (action, voucher) => {
    setActionDialog({ open: true, action, voucher, notes: '', rejectionReason: '' })
  }

  const validateForm = () => {
    const errors = validateVoucherForm(formData, user)
    setFormErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmitForm = async () => {
    if (!validateForm()) return

    setIsSubmitting(true)
    try {
      const submitData = applyRoleScope({
        ...formData,
        amount: parseFloat(formData.amount)
      }, user)

      if (formDialog.mode === 'create') {
        await dispatch(createFinancialVoucher(submitData))
      } else {
        await dispatch(updateFinancialVoucher({ id: formDialog.voucher.id, ...submitData }))
      }

      setFormDialog({ open: false, mode: 'create', voucher: null })
      setFormErrors({})
      // Don't call handleRefresh() here as the slice will update the state automatically
    } catch (error) {
    } finally {
      setIsSubmitting(false)
    }
  }

  const voucherTypeCategories = (categories || []).filter(c => !formData.type || c.type === formData.type)
  const activeVoucherTypeCategories = voucherTypeCategories.filter(c => c.status === 'ACTIVE')
  const filterCategories = (categories || []).filter(c => !filters.type || c.type === filters.type)

  const saveCategory = async () => {
    if (!categoryDialog.name.trim()) return
    const payload = { name: categoryDialog.name.trim(), type: categoryDialog.type, status: categoryDialog.status }
    if (categoryDialog.id) await dispatch(updateFinancialVoucherCategory({ id: categoryDialog.id, ...payload }))
    else await dispatch(createFinancialVoucherCategory(payload))
    setCategoryDialog({ open: false, id: null, name: '', type: 'EXPENSE', status: 'ACTIVE' })
    dispatch(fetchFinancialVoucherCategories(user?.role === 'ADMIN' ? { includeInactive: 'true' } : {}))
  }

  const handleDeleteCategory = async (id) => {
    await dispatch(deleteFinancialVoucherCategory(id))
    dispatch(fetchFinancialVoucherCategories(user?.role === 'ADMIN' ? { includeInactive: 'true' } : {}))
  }

  const handleConfirmAction = async () => {
    try {
      const { action, voucher, notes, rejectionReason } = actionDialog

      switch (action) {
        case 'approve':
          await dispatch(approveFinancialVoucher({ id: voucher.id, notes }))
          break
        case 'reject':
          await dispatch(rejectFinancialVoucher({ id: voucher.id, notes, rejectionReason }))
          break
        case 'delete':
          await dispatch(deleteFinancialVoucher(voucher.id))
          break
      }

      setActionDialog({ open: false, action: '', voucher: null, notes: '', rejectionReason: '' })
      // Don't call handleRefresh() here as the slice will update the state automatically
    } catch (error) {
    }
  }

  const closeFormDialog = () => {
    setFormDialog({ open: false, mode: 'create', voucher: null })
  }

  const cancelFormDialog = () => {
    closeFormDialog()
    setFormErrors({})
  }

  return (
    <DashboardLayout>
      <LocalizationProvider dateAdapter={AdapterDateFns}>
        <Box sx={{ py: 1.5 }}>
          <FinancialVouchersHeader
            user={user}
            onRefresh={handleRefresh}
            onCreate={handleCreateVoucher}
          />

          <ReportExportCard
            exportError={exportError}
            onDismissExportError={() => setExportError('')}
            reportFilters={reportFilters}
            setReportFilters={setReportFilters}
            branches={branches}
            warehouses={warehouses}
            loadingBranches={loadingBranches}
            loadingWarehouses={loadingWarehouses}
            isExporting={isExporting}
            exportAnchorEl={exportAnchorEl}
            onExportClick={handleExportClick}
            onExportClose={handleExportClose}
            onExport={handleExport}
          />

          <VoucherFilters
            filters={filters}
            onFilterChange={handleFilterChange}
            onClearFilters={handleClearFilters}
            onCategoryChange={handleCategoryChange}
            filterCategories={filterCategories}
            branches={branches}
            warehouses={warehouses}
            loadingBranches={loadingBranches}
            loadingWarehouses={loadingWarehouses}
            user={user}
          />

          {/* Success Alert */}
          {success && (
            <Alert
              severity="success"
              sx={{ mb: 3 }}
              onClose={() => dispatch(clearSuccess())}
            >
              {success}
            </Alert>
          )}

          {/* Error Alert */}
          {error && (
            <Alert
              severity="error"
              sx={{ mb: 3 }}
              onClose={() => dispatch(clearError())}
            >
              {error}
            </Alert>
          )}

          <VouchersTable
            vouchers={vouchers}
            isLoading={isLoading}
            totalAmount={totalAmount}
            pagination={pagination}
            filters={filters}
            user={user}
            onView={handleViewVoucher}
            onEdit={handleEditVoucher}
            onAction={handleAction}
            onPageChange={(page) => handleFilterChange('page', page)}
          />

          <VoucherFormDialog
            formDialog={formDialog}
            formData={formData}
            setFormData={setFormData}
            formErrors={formErrors}
            onClose={closeFormDialog}
            onCancel={cancelFormDialog}
            onSubmit={handleSubmitForm}
            isSubmitting={isSubmitting}
            activeVoucherTypeCategories={activeVoucherTypeCategories}
            categoriesLoading={categoriesLoading}
            categoriesError={categoriesError}
            user={user}
            branches={branches}
            warehouses={warehouses}
            loadingBranches={loadingBranches}
            loadingWarehouses={loadingWarehouses}
          />

          <VoucherCategoryDialog
            categoryDialog={categoryDialog}
            setCategoryDialog={setCategoryDialog}
            categories={categories}
            onSave={saveCategory}
            onDelete={handleDeleteCategory}
          />

          <VoucherActionDialog
            actionDialog={actionDialog}
            setActionDialog={setActionDialog}
            onClose={() => setActionDialog({ open: false, action: '', voucher: null, notes: '', rejectionReason: '' })}
            onConfirm={handleConfirmAction}
          />

          {/* Reports now handled by dedicated reports page */}
        </Box>
      </LocalizationProvider>
    </DashboardLayout>
  )
}

export default FinancialVouchersPage
