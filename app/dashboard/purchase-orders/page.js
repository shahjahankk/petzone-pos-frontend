'use client'
import { formatDisplayDate } from '../../../utils/displayDates'
import React, { useEffect, useState, useMemo, useCallback, useRef } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import {
  Box, Typography, Button, TextField, FormControl, InputLabel, Select, MenuItem,
  Chip, Grid, Paper, InputAdornment, IconButton, Tooltip, Card, CardContent,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Alert,
  CircularProgress, Pagination, Dialog, DialogTitle, DialogContent, DialogActions,
  Badge, Autocomplete, Stack, alpha, Checkbox
} from '@mui/material'
import AppDatePicker from '../../../components/date/AppDatePicker'
import AppDateField from '../../../components/date/AppDateField'
import {
  Search as SearchIcon, Clear as ClearIcon, FilterList as FilterIcon,
  Add as AddIcon, Edit as EditIcon, Delete as DeleteIcon, Visibility as ViewIcon,
  CheckCircle as CheckIcon, Business as BusinessIcon,
  Inventory as InventoryIcon, Cancel as CancelIcon,
  Close as CloseIcon
} from '@mui/icons-material'
import withAuth from '../../../components/auth/withAuth.js'
import DashboardLayout from '../../../components/layout/DashboardLayout'
import RouteGuard from '../../../components/auth/RouteGuard'
import {
  fetchPurchaseOrders, fetchPurchaseOrder, fetchSuppliers,
  createPurchaseOrder, updatePurchaseOrderStatus, updatePurchaseOrder,
  deletePurchaseOrder, setFilters, clearFilters, setPagination
} from '../../store/slices/purchaseOrdersSlice'
import api from '../../../utils/axios'
import { FormHeader, TotalBar, PaymentFields, ActionButtons, HeaderFields } from './components/PurchaseOrderFormParts'
import { OrderItemsTable } from './components/OrderItemsTable'
import { isOpenPoStatus, emptyItem, getInitialPurchaseOrderFormData, buildPurchaseOrderPayload } from './purchaseOrderHelpers.mjs'
import { defaultCategories, statusConfig, purchaseOrderSchema } from './purchaseOrderConfig'
import PurchaseOrderFilters from './components/PurchaseOrderFilters'
import PurchaseOrdersTable from './components/PurchaseOrdersTable'
import PurchaseOrderDialogs from './components/PurchaseOrderDialogs'
import usePurchaseOrderScope from './usePurchaseOrderScope'

// ── Constants ────────────────────────────────────────────────────────────────
function PurchaseOrdersPage() {
  const dispatch = useDispatch()

  // ── Redux state ───────────────────────────────────────────────────────────
  const { user: originalUser }                                                    = useSelector((state) => state.auth)
  const { data: purchaseOrders, suppliers, loading, error, pagination, filters } = useSelector((state) => state.purchaseOrders)

  const { isAdminMode, urlParams, initialized, user, scopeInfo } = usePurchaseOrderScope(originalUser)

  // ── Form state ────────────────────────────────────────────────────────────
  const getInitialFormData = useCallback(() => getInitialPurchaseOrderFormData({ user, filters }), [user, filters])

  const [formData,          setFormData]          = useState(getInitialFormData)
  const [formErrors,        setFormErrors]        = useState({})
  const [submitError,       setSubmitError]       = useState(null)
  const [isSubmitting,      setIsSubmitting]      = useState(false)
  const [inventoryOptions,  setInventoryOptions]  = useState([])
  const [categoriesFromApi, setCategoriesFromApi] = useState([])
  const [itemSearchStates,  setItemSearchStates]  = useState({})

  // ── Dialog state ──────────────────────────────────────────────────────────
  const [formDialogOpen,   setFormDialogOpen]   = useState(false)
  const [viewDialogOpen,   setViewDialogOpen]   = useState(false)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [editDialogOpen,   setEditDialogOpen]   = useState(false)
  const [selectedOrder,    setSelectedOrder]    = useState(null)
  const [editingOrder,     setEditingOrder]     = useState(null)
  const [selectedRows,     setSelectedRows]     = useState([])

  // ── Derived values ────────────────────────────────────────────────────────
  const isScopeTypeLocked = user?.role !== 'ADMIN'

  const totalAmount = useMemo(() =>
    formData.items.reduce((t, i) => t + (i.quantityOrdered * i.unitPrice), 0),
    [formData.items]
  )

  const categoryOptions = useMemo(() => {
    const merged = [...defaultCategories]
    categoriesFromApi.forEach(c => { if (c && !merged.includes(c)) merged.push(c) })
    inventoryOptions.forEach(o => { if (o?.category && !merged.includes(o.category)) merged.push(o.category) })
    return merged
  }, [categoriesFromApi, inventoryOptions])

  // ── Effect: inject scope into Redux filters once initialized ──────────────
  useEffect(() => {
    if (!initialized) return
    if (isAdminMode && urlParams.scope && urlParams.id) {
      dispatch(setFilters({
        scopeType: urlParams.scope === 'branch' ? 'BRANCH' : 'WAREHOUSE',
        scopeId:   urlParams.id,
      }))
    } else if (originalUser?.role === 'CASHIER' && originalUser?.branchId) {
      dispatch(setFilters({ scopeType: 'BRANCH', scopeId: String(originalUser.branchId) }))
    } else if (originalUser?.role === 'WAREHOUSE_KEEPER' && originalUser?.warehouseId) {
      dispatch(setFilters({ scopeType: 'WAREHOUSE', scopeId: String(originalUser.warehouseId) }))
    }
  }, [initialized, isAdminMode, urlParams, originalUser, dispatch])

  // ── Effect: fetch POs when filters change ─────────────────────────────────
  useEffect(() => {
    if (!initialized) return
    dispatch(fetchPurchaseOrders(filters))
  }, [dispatch, filters, initialized])

  // ── Effect: fetch suppliers once ─────────────────────────────────────────
  useEffect(() => { dispatch(fetchSuppliers()) }, [dispatch])

  // ── Effect: re-init form when URL params resolve ──────────────────────────
  useEffect(() => {
    if (!initialized) return
    setFormData(getInitialFormData())
  }, [initialized, getInitialFormData])

  // ── Effect: load inventory for item search ────────────────────────────────
  useEffect(() => {
    const loadInventory = async () => {
      try {
        if (!formDialogOpen && !editDialogOpen) return
        if (!formData.scopeType || !formData.scopeId) return
        const res  = await api.get('/inventory', { params: { scopeType: formData.scopeType, scopeId: formData.scopeId, limit: 'all' } })
        const data = res.data?.data || res.data || []
        setInventoryOptions(Array.isArray(data)
          ? data.map(i => ({
              id: i.id,
              label: i.name,
              name: i.name,
              sku: i.sku,
              barcode: i.barcode,
              category: i.category || 'General',
              costPrice: i.costPrice ?? i.cost_price,
              sellingPrice: i.sellingPrice ?? i.selling_price
            })).filter(o => o.name)
          : [])
      } catch { setInventoryOptions([]) }
    }
    loadInventory()
  }, [formDialogOpen, editDialogOpen, formData.scopeType, formData.scopeId])

  // ── Effect: load categories ───────────────────────────────────────────────
  useEffect(() => {
    const loadCategories = async () => {
      try {
        const res  = await api.get('/categories')
        const data = res.data?.data || res.data || []
        setCategoriesFromApi(Array.isArray(data) ? data.map(c => c?.name || c?.label || c?.category || c).filter(Boolean) : [])
      } catch { setCategoriesFromApi([]) }
    }
    if (formDialogOpen || editDialogOpen) loadCategories()
  }, [formDialogOpen, editDialogOpen])

  // ── Effect: clear item search states when dialogs close ──────────────────
  useEffect(() => {
    if (!formDialogOpen && !editDialogOpen) setItemSearchStates({})
  }, [formDialogOpen, editDialogOpen])

  // ── Form helpers ──────────────────────────────────────────────────────────
  const handleFieldChange = useCallback((field, value) => {
    setFormData(p => ({ ...p, [field]: value }))
    setFormErrors(p => ({ ...p, [field]: null }))
  }, [])

  const handleItemChange = useCallback((index, field, value) =>
    setFormData(p => ({ ...p, items: p.items.map((item, i) => i === index ? { ...item, [field]: value } : item) }))
  , [])

  const getItemSearchState    = useCallback((i) => itemSearchStates[i] || { search: '', open: false, highlightIndex: -1 }, [itemSearchStates])
  const updateItemSearchState = useCallback((i, u) => setItemSearchStates(p => ({ ...p, [i]: { ...( p[i] || { search: '', open: false, highlightIndex: -1 }), ...u } })), [])

  const handleItemSearchChange = useCallback((i, v) => {
    updateItemSearchState(i, { search: v, open: true })
    handleItemChange(i, 'itemName', v)
  }, [updateItemSearchState, handleItemChange])

  const handleItemSelect = useCallback((index, product) => {
    setFormData(p => ({
      ...p,
      items: p.items.map((item, i) => {
        if (i !== index) return item
        const next = {
          ...item,
          inventoryItemId: product.id ?? null,
          itemName:        product.name,
          itemSku:         product.sku || '',
          itemBarcode:     product.barcode || item.itemBarcode || '',
          itemCategory:    product.category || 'General'
        }
        if (product.costPrice != null && product.costPrice > 0) {
          next.unitPrice = parseFloat(product.costPrice)
        }
        if (product.sellingPrice != null && product.sellingPrice > 0) {
          next.sellingPrice = parseFloat(product.sellingPrice)
        }
        return next
      })
    }))
    setFormErrors(err => {
      const k = `items[${index}].itemName`
      if (!err[k]) return err
      const { [k]: _, ...rest } = err
      return rest
    })
    updateItemSearchState(index, { search: product.name, open: false, highlightIndex: -1 })
  }, [updateItemSearchState])

  const addItem = useCallback((afterIndex = null) => {
    setFormData(p => {
      const ni = [...p.items]
      ni.splice(afterIndex !== null ? afterIndex + 1 : ni.length, 0, emptyItem())
      return { ...p, items: ni }
    })
    setSelectedRows([])
  }, [])

  const deleteSelectedRows = useCallback(() => {
    setFormData(p => {
      if (p.items.length - selectedRows.length < 1) return p
      return { ...p, items: p.items.filter((_, i) => !selectedRows.includes(i)) }
    })
    setSelectedRows([])
  }, [selectedRows])

  const handleRowSelect = useCallback((index, checked) =>
    setSelectedRows(p => checked ? [...p, index] : p.filter(i => i !== index))
  , [])

  const handleSelectAll = useCallback((checked) =>
    setSelectedRows(checked ? formData.items.map((_, i) => i) : [])
  , [formData.items])

  const handleSearchChange = useCallback((e) => {
    dispatch(setFilters({ search: e.target.value, page: 1 }))
  }, [dispatch])

  const handleLimitChange = useCallback((e) => {
    dispatch(setFilters({ limit: Number(e.target.value), page: 1 }))
  }, [dispatch])

  const handlePageChange = useCallback((_event, newPage) => {
    dispatch(setFilters({ page: newPage }))
  }, [dispatch])

  const validateForm = useCallback(async () => {
    try {
      await purchaseOrderSchema.validate(formData, { abortEarly: false })
      setFormErrors({})
      setSubmitError(null)
      return true
    } catch (error) {
      const e = {}
      error.inner.forEach(er => { e[er.path] = er.message })
      setFormErrors(e)
      const firstError = error?.inner?.[0]?.message || 'Please fix validation errors before submitting'
      setSubmitError(firstError)
      return false
    }
  }, [formData])

  const resetForm = useCallback(() => {
    setFormData(getInitialFormData())
    setFormErrors({})
    setSubmitError(null)
    setEditingOrder(null)
    setSelectedRows([])
  }, [getInitialFormData])

  // ── CRUD handlers ─────────────────────────────────────────────────────────
  const handleSubmit = async () => {
    if (!await validateForm()) return
    setSubmitError(null)
    setIsSubmitting(true)
    try {
      await dispatch(createPurchaseOrder(buildPurchaseOrderPayload(formData, totalAmount))).unwrap()
      setFormDialogOpen(false)
      resetForm()
      dispatch(fetchPurchaseOrders(filters))
    } catch (e) {
      const msg = typeof e === 'string' ? e : (e?.message || 'Could not create purchase order')
      setSubmitError(msg)
    } finally { setIsSubmitting(false) }
  }

  const handleEditOrder = async (order) => {
    try {
      const response  = await dispatch(fetchPurchaseOrder(order.id))
      const fullOrder = response.payload.data
      setEditingOrder(fullOrder)
      setFormData({
        supplierId:       fullOrder.supplierId,
        scopeType:        fullOrder.scopeType,
        scopeId:          fullOrder.scopeId,
        orderDate:        fullOrder.orderDate,
        expectedDelivery: fullOrder.expectedDelivery || '',
        notes:            fullOrder.notes || '',
          paymentMethod:   fullOrder.paymentMethod || 'CREDIT',
          paidAmount:      Number(fullOrder.paidAmount || 0),
        items: fullOrder.items.map(item => ({
          id:              item.id,
          inventoryItemId: item.inventoryItemId,
          itemName:        item.itemName,
          itemSku:         item.itemSku         || '',
          itemBarcode:     item.itemBarcode     || '',
          itemCategory:    item.itemCategory    || 'General',
          itemDescription: item.itemDescription || '',
          quantityOrdered: item.quantityOrdered,
          unitPrice:       item.unitPrice,
          sellingPrice:    item.sellingPrice != null ? item.sellingPrice : null,
          notes:           item.notes || ''
        }))
      })
      setSelectedRows([])
      setEditDialogOpen(true)
    } catch (e) {}
  }

  const handleViewOrder = async (order) => {
    try {
      const response = await dispatch(fetchPurchaseOrder(order.id))
      setSelectedOrder(response.payload.data)
      setViewDialogOpen(true)
    } catch (e) {}
  }

  const handleStatusUpdate = async (orderId, status) => {
    try {
      await dispatch(updatePurchaseOrderStatus({ id: orderId, status })).unwrap()
      dispatch(fetchPurchaseOrders(filters))
    } catch (e) {
      window.alert(e?.message || e || 'Failed to update purchase order status')
    }
  }

  const handleDeleteOrder = async () => {
    if (!selectedOrder) return
    try {
      await dispatch(deletePurchaseOrder(selectedOrder.id)).unwrap()
      setDeleteDialogOpen(false)
      setSelectedOrder(null)
      dispatch(fetchPurchaseOrders(filters))
    } catch (e) {}
  }

  const handleUpdateSubmit = async () => {
    if (!editingOrder) return
    if (!await validateForm()) return
    setSubmitError(null)
    setIsSubmitting(true)
    try {
      await dispatch(updatePurchaseOrder({
        id: editingOrder.id,
        orderData: buildPurchaseOrderPayload(formData, totalAmount)
      })).unwrap()
      setEditDialogOpen(false)
      resetForm()
      dispatch(fetchPurchaseOrders(filters))
    } catch (e) {
      const msg = typeof e === 'string' ? e : (e?.message || 'Could not update purchase order')
      setSubmitError(msg)
    } finally {
      setIsSubmitting(false)
    }
  }

  const dialogPaperProps = useMemo(() => ({
    sx: {
      width: '98vw',
      maxWidth: 1800,
      minHeight: '88vh',
      maxHeight: '96vh',
      borderRadius: 2,
      display: 'flex',
      flexDirection: 'column',
    },
  }), [])

  const itemsTableProps = useMemo(() => ({
    items: formData.items,
    formErrors,
    inventoryOptions,
    categoryOptions,
    onItemChange: handleItemChange,
    onAddItemBelow: addItem,
    onDeleteSelected: deleteSelectedRows,
    selectedRows,
    onRowSelect: handleRowSelect,
    onSelectAll: handleSelectAll,
    getItemSearchState,
    updateItemSearchState,
    handleItemSearchChange,
    handleItemSelect,
  }), [
    formData.items,
    formErrors,
    inventoryOptions,
    categoryOptions,
    handleItemChange,
    addItem,
    deleteSelectedRows,
    selectedRows,
    handleRowSelect,
    handleSelectAll,
    getItemSearchState,
    updateItemSearchState,
    handleItemSearchChange,
    handleItemSelect,
  ])

  return (
    <RouteGuard allowedRoles={['ADMIN', 'WAREHOUSE_KEEPER', 'CASHIER']}>
      <DashboardLayout>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Box>
            <Typography variant="h4" fontWeight={700}>Purchase Orders</Typography>
          </Box>
          <Box>
            <Button variant="contained" color="primary" startIcon={<AddIcon />}
              onClick={() => { setSubmitError(null); setFormDialogOpen(true) }}>Create Order</Button>
          </Box>
        </Box>

        <PurchaseOrderFilters
          filters={filters}
          suppliers={suppliers}
          statusConfig={statusConfig}
          dispatch={dispatch}
          handleSearchChange={handleSearchChange}
        />

        <PurchaseOrdersTable
          loading={loading}
          error={error}
          purchaseOrders={purchaseOrders}
          pagination={pagination}
          filters={filters}
          user={user}
          originalUser={originalUser}
          statusConfig={statusConfig}
          isOpenPoStatus={isOpenPoStatus}
          handleViewOrder={handleViewOrder}
          handleEditOrder={handleEditOrder}
          handleStatusUpdate={handleStatusUpdate}
          setSelectedOrder={setSelectedOrder}
          setDeleteDialogOpen={setDeleteDialogOpen}
          handleLimitChange={handleLimitChange}
          handlePageChange={handlePageChange}
        />

        <PurchaseOrderDialogs
          formDialogOpen={formDialogOpen}
          setFormDialogOpen={setFormDialogOpen}
          dialogPaperProps={dialogPaperProps}
          submitError={submitError}
          setSubmitError={setSubmitError}
          formData={formData}
          formErrors={formErrors}
          suppliers={suppliers}
          isScopeTypeLocked={isScopeTypeLocked}
          handleFieldChange={handleFieldChange}
          totalAmount={totalAmount}
          itemsTableProps={itemsTableProps}
          handleSubmit={handleSubmit}
          isSubmitting={isSubmitting}
          selectedRows={selectedRows}
          deleteSelectedRows={deleteSelectedRows}
          addItem={addItem}
          editDialogOpen={editDialogOpen}
          setEditDialogOpen={setEditDialogOpen}
          resetForm={resetForm}
          editingOrder={editingOrder}
          handleUpdateSubmit={handleUpdateSubmit}
          viewDialogOpen={viewDialogOpen}
          setViewDialogOpen={setViewDialogOpen}
          selectedOrder={selectedOrder}
          statusConfig={statusConfig}
          deleteDialogOpen={deleteDialogOpen}
          setDeleteDialogOpen={setDeleteDialogOpen}
          handleDeleteOrder={handleDeleteOrder}
        />
      </DashboardLayout>
    </RouteGuard>
  )
}

export default PurchaseOrdersPage