'use client'
import React, { useEffect, useState, useMemo, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { useDispatch, useSelector } from 'react-redux'
import {
  Box,
  Typography,
  Button,
  FormControl,
  Select,
  MenuItem,
  Card,
  CardContent,
  Alert,
  CircularProgress,
  Pagination,
  Snackbar
} from '@mui/material'
import {
  CloudUpload as UploadIcon,
  FileDownload as DownloadIcon
} from '@mui/icons-material'
import DashboardLayout from '../../../components/layout/DashboardLayout'
import RouteGuard from '../../../components/auth/RouteGuard'
import EntityFormDialog from '../../../components/crud/EntityFormDialog'
import ConfirmationDialog from '../../../components/crud/ConfirmationDialog'
import ExcelUploadDialog from '../../../components/upload/ExcelUploadDialog'
import { fetchInventory, createInventoryItem, updateInventoryItem, deleteInventoryItem } from '../../store/slices/inventorySlice'
import { fetchBranchSettings } from '../../store/slices/branchesSlice'
import { fetchWarehouseSettings } from '../../store/slices/warehousesSlice'
import api from '../../../utils/axios'
import { usePermissions } from '../../../hooks/usePermissions'
import InventoryFilters from './components/InventoryFilters'
import InventoryTable from './components/InventoryTable'
import { inventorySchema, getFields } from './inventoryFormConfig'
import { applyClientFilters, buildFilterSummary, getScopeDisplayName } from './inventoryFiltering.mjs'

function InventoryPage() {
  const dispatch = useDispatch()
  const router = useRouter()
  const { data: inventory, total: totalFromServer, loading, error } = useSelector((state) => state.inventory)
  
  const { user: originalUser } = useSelector((state) => state.auth)
  const [toast, setToast] = useState({ open: false, message: '', severity: 'info' })
  const showToast = useCallback((message, severity = 'info') => {
    setToast({ open: true, message, severity })
  }, [])
  const handleToastClose = useCallback(() => {
    setToast((prev) => ({ ...prev, open: false }))
  }, [])
  
  const [urlParams, setUrlParams] = useState({})
  const [isAdminMode, setIsAdminMode] = useState(false)
  const [initialized, setInitialized] = useState(false)

useEffect(() => {
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search)
    const role = params.get('role')
    const scope = params.get('scope')
    const id = params.get('id')
    
    if (role && scope && id && originalUser?.role === 'ADMIN') {
      setUrlParams({ role, scope, id })
      setIsAdminMode(true)
    } else {
      setUrlParams({})
      setIsAdminMode(false)
    }
    setInitialized(true)  // ← mark ready after URL parsed
  }
}, [originalUser])
  
  const getEffectiveUser = useCallback((originalUser) => {
    if (!isAdminMode || !urlParams.role) {
      return originalUser
    }
    
    return {
      ...originalUser,
      role: urlParams.role.toUpperCase(),
      branchId: urlParams.scope === 'branch' ? parseInt(urlParams.id) : null,
      warehouseId: urlParams.scope === 'warehouse' ? parseInt(urlParams.id) : null,
      branchName: urlParams.scope === 'branch' ? `Branch ${urlParams.id}` : null,
      warehouseName: urlParams.scope === 'warehouse' ? `Warehouse ${urlParams.id}` : null,
      isAdminMode: true,
      originalRole: originalUser.role,
      originalUser: originalUser
    }
  }, [isAdminMode, urlParams])
  
  const getScopeInfo = useCallback(() => {
    if (!isAdminMode || !urlParams.role) {
      return null
    }
    
    return {
      scopeType: urlParams.scope === 'branch' ? 'BRANCH' : 'WAREHOUSE',
      scopeId: urlParams.id,
      scopeName: urlParams.scope === 'branch' ? `Branch ${urlParams.id}` : `Warehouse ${urlParams.id}`
    }
  }, [isAdminMode, urlParams])
  
  const user = useMemo(() => getEffectiveUser(originalUser), [getEffectiveUser, originalUser])
  const scopeInfo = useMemo(() => getScopeInfo(), [getScopeInfo])
  const { branchSettings } = useSelector((state) => state.branches)
  const { warehouseSettings, data: warehouses } = useSelector((state) => state.warehouses)
  const { hasPermission } = usePermissions()
  
  const [formDialogOpen, setFormDialogOpen] = useState(false)
  const [confirmationDialogOpen, setConfirmationDialogOpen] = useState(false)
  const [excelUploadOpen, setExcelUploadOpen] = useState(false)
  const [exportingExcel, setExportingExcel] = useState(false)
  const [selectedEntity, setSelectedEntity] = useState(null)
  const [isEdit, setIsEdit] = useState(false)
  const [formSubmitting, setFormSubmitting] = useState(false)
  
  // States for admin filtering
  const [selectedWarehouseId, setSelectedWarehouseId] = useState(null)
  const [selectedBranchId, setSelectedBranchId] = useState(null)
  const [branches, setBranches] = useState([])
  const [warehousesList, setWarehousesList] = useState([])
  const [scopeNameMap, setScopeNameMap] = useState({ branches: {}, warehouses: {} })

  const [searchTerm, setSearchTerm] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [stockFilter, setStockFilter] = useState('all')
  const [scopeFilter, setScopeFilter] = useState('all')
  const [soldFilter, setSoldFilter] = useState('all')
  const [returnedFilter, setReturnedFilter] = useState('all')
  const [sortBy, setSortBy] = useState('name')
  const [sortOrder, setSortOrder] = useState('asc')

  useEffect(() => {
    if (isAdminMode && scopeInfo) {
    setScopeFilter(scopeInfo.scopeType)    } 
    else if (user?.role === 'CASHIER') {
      setScopeFilter('BRANCH')
    } else if (user?.role === 'WAREHOUSE_KEEPER') {
      setScopeFilter('WAREHOUSE')
    } else {
      setScopeFilter('all')
    }
  }, [isAdminMode, scopeInfo, user?.role])
useEffect(() => {
  if (originalUser?.role === 'CASHIER' && originalUser?.branchId) {
    dispatch(fetchBranchSettings(originalUser.branchId))
  } else if (originalUser?.role === 'WAREHOUSE_KEEPER' && originalUser?.warehouseId) {
    dispatch(fetchWarehouseSettings(originalUser.warehouseId))
  }
}, [dispatch, originalUser?.role, originalUser?.branchId, originalUser?.warehouseId])
  useEffect(() => {
    if (scopeFilter === 'WAREHOUSE') {
      setSelectedBranchId(null)
    } else if (scopeFilter === 'BRANCH') {
      setSelectedWarehouseId(null)
    } else {
      setSelectedWarehouseId(null)
      setSelectedBranchId(null)
    }
  }, [scopeFilter])
  
  const [page, setPage] = useState(1)
  const [rowsPerPage, setRowsPerPage] = useState(25)
  const [categoriesFromApi, setCategoriesFromApi] = useState([])

  // Fetch branches and warehouses
  useEffect(() => {
    const fetchScopes = async () => {
      try {
        if (user?.role === 'ADMIN') {
          // Fetch warehouses
          const warehouseRes = await api.get('/warehouses')
          const warehouseData = warehouseRes.data?.data || warehouseRes.data || []
          setWarehousesList(warehouseData)
          
          const warehouseMap = {}
          warehouseData.forEach(w => {
            warehouseMap[w.id] = w.name
          })
          
          // Fetch branches
          const branchRes = await api.get('/branches')
          const branchData = branchRes.data?.data || branchRes.data || []
          setBranches(branchData)
          
          const branchMap = {}
          branchData.forEach(b => {
            branchMap[b.id] = b.name
          })
          
          setScopeNameMap({ branches: branchMap, warehouses: warehouseMap })
        } else if (user?.role === 'CASHIER' && user?.branchId) {
          try {
            const branchRes = await api.get(`/branches/${user.branchId}`)
            const branchData = branchRes.data?.data || branchRes.data
            if (branchData) {
              setScopeNameMap(prev => ({
                ...prev,
                branches: { ...prev.branches, [user.branchId]: branchData.name }
              }))
            }
          } catch (err) {
          }
        } else if (user?.role === 'WAREHOUSE_KEEPER' && user?.warehouseId) {
          try {
            const warehouseRes = await api.get(`/warehouses/${user.warehouseId}`)
            const warehouseData = warehouseRes.data?.data || warehouseRes.data
            if (warehouseData) {
              setScopeNameMap(prev => ({
                ...prev,
                warehouses: { ...prev.warehouses, [user.warehouseId]: warehouseData.name }
              }))
            }
          } catch (err) {
          }
        }
      } catch (err) {
      }
    }
    
    fetchScopes()
  }, [user])

  // Fetch categories
  useEffect(() => {
    let isMounted = true
    const fetchCategories = async () => {
      try {
        const res = await api.get('/categories')
        if (isMounted) {
          const data = res.data?.data || res.data || []
          const mapped = Array.isArray(data)
            ? data
                .filter(c => c?.name)
                .map(c => ({ value: c.name, label: c.name, name: c.name }))
            : []
          setCategoriesFromApi(mapped)
        }
      } catch (err) {
      }
    }
    fetchCategories()
    return () => {
      isMounted = false
    }
  }, [])

const getFetchParams = useCallback(() => {
  const params = { page, limit: rowsPerPage }
  
  if (searchTerm.trim()) params.search = searchTerm.trim()
  if (categoryFilter !== 'all') params.category = categoryFilter

  // Admin simulation takes absolute priority
  if (isAdminMode && urlParams.scope && urlParams.id) {
    params.scopeType = urlParams.scope === 'branch' ? 'BRANCH' : 'WAREHOUSE'
    params.scopeId = String(urlParams.id)
  } else if (originalUser?.role === 'CASHIER' && originalUser?.branchId) {
    params.scopeType = 'BRANCH'
    params.scopeId = String(originalUser.branchId)
  } else if (originalUser?.role === 'WAREHOUSE_KEEPER' && originalUser?.warehouseId) {
    params.scopeType = 'WAREHOUSE'
    params.scopeId = String(originalUser.warehouseId)
  } else if (originalUser?.role === 'ADMIN') {
    if (scopeFilter === 'WAREHOUSE' && selectedWarehouseId) {
      params.scopeType = 'WAREHOUSE'
      params.scopeId = String(selectedWarehouseId)
    } else if (scopeFilter === 'BRANCH' && selectedBranchId) {
      params.scopeType = 'BRANCH'
      params.scopeId = String(selectedBranchId)
    } else if (scopeFilter === 'WAREHOUSE') {
      params.scopeType = 'WAREHOUSE'
    } else if (scopeFilter === 'BRANCH') {
      params.scopeType = 'BRANCH'
    }
  }

  params.sortBy = sortBy
  params.sortOrder = sortOrder
  
  return params
}, [
  page, rowsPerPage, searchTerm, categoryFilter,
  isAdminMode, urlParams,           // ← use urlParams directly, not derived scopeInfo
  originalUser,                     // ← use originalUser, not derived user
  scopeFilter, selectedWarehouseId, selectedBranchId,
  sortBy, sortOrder
])

  const categories = useMemo(() => {
    const apiCats = categoriesFromApi.map(c => c.name).filter(Boolean)
    const inventoryCats = (inventory || []).map(item => item.category).filter(Boolean)
    const merged = [...new Set([...apiCats, ...inventoryCats])]
    return merged.sort()
  }, [inventory, categoriesFromApi])

  const clearFilters = () => {
    setSearchTerm('')
    setCategoryFilter('all')
    setStockFilter('all')
    setScopeFilter('all')
    setSoldFilter('all')
    setReturnedFilter('all')
    setSortBy('name')
    setSortOrder('asc')
    setSelectedWarehouseId(null)
    setSelectedBranchId(null)
    setPage(1)
    
 
  }

  const getFilterSummary = () => buildFilterSummary({
    searchTerm,
    categoryFilter,
    stockFilter,
    scopeFilter,
    soldFilter,
    returnedFilter,
    isAdminMode,
    scopeInfo,
    user,
    scopeNameMap,
    selectedWarehouseId,
    selectedBranchId,
  })

  // Reset page when server-side filters change
  useEffect(() => {
    setPage(1)
  }, [searchTerm, categoryFilter, scopeFilter, selectedWarehouseId, selectedBranchId, sortBy, sortOrder])

useEffect(() => {
  if (!initialized) return  // ← wait for URL params to be read
  dispatch(fetchInventory(getFetchParams()))
}, [dispatch, getFetchParams, initialized])

  // Stock/catalog adds go through Purchase Orders (simpler + correct ledger flow)
  const handleAdd = () => {
    router.push('/dashboard/purchase-orders')
  }

  const handleEdit = (entity) => {
    // Keep immutable stock, scope, SKU, audit, and aggregate values out of the
    // form state so react-hook-form cannot submit or validate hidden fields.
    setSelectedEntity({
      id: entity.id,
      name: entity.name ?? '',
      barcode: entity.barcode ?? '',
      description: entity.description ?? '',
      category: entity.category ?? '',
      unit: entity.unit ?? '',
      sellingPrice: entity.sellingPrice ?? 0,
    })
    setIsEdit(true)
    setFormDialogOpen(true)
  }

  const handleFormClose = () => {
    setFormDialogOpen(false)
    setSelectedEntity(null)
    setIsEdit(false)
  }

  const handleDeleteClick = (entity) => {
    setSelectedEntity(entity)
    setConfirmationDialogOpen(true)
  }

  const handleConfirmationClose = () => {
    setConfirmationDialogOpen(false)
    setSelectedEntity(null)
  }

  const handleExcelUploadSuccess = (result) => {
    // Clear cache and refresh
    dispatch(fetchInventory(getFetchParams()))
    setExcelUploadOpen(false)
  }

  const handleExportExcel = async () => {
    setExportingExcel(true)
    try {
      const params = { ...getFetchParams() }
      delete params.page
      delete params.limit

      const response = await api.get('/inventory/export-excel', {
        params,
        responseType: 'blob',
      })

      const dateStamp = new Date().toISOString().split('T')[0]
      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', `inventory-stock-by-location-${dateStamp}.xlsx`)
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.URL.revokeObjectURL(url)
    } catch (error) {
      console.error('Failed to export inventory Excel:', error)
    } finally {
      setExportingExcel(false)
    }
  }

const handleCreate = async (data) => {
  setFormSubmitting(true)
  try {
    const result = await dispatch(createInventoryItem(data))
    if (createInventoryItem.fulfilled.match(result)) {
      handleFormClose()
      dispatch(fetchInventory(getFetchParams()))
      showToast('Inventory item created', 'success')
    } else if (createInventoryItem.rejected.match(result)) {
      const err = result.payload || result.error
      let message = 'Failed to create inventory item'
      if (err) {
        if (err?.status === 403 || err?.statusCode === 403) {
          // Role-specific 403 message
          if (originalUser?.role === 'CASHIER') {
            message = '🔒 Access denied. You do not have permission to add inventory items. Please contact your Admin to enable this permission.'
          } else if (originalUser?.role === 'WAREHOUSE_KEEPER') {
            message = '🔒 Access denied. You do not have permission to add inventory items. Please contact your Admin to enable this permission.'
          } else {
            message = '🔒 Access denied. Please select a valid Branch or Warehouse scope from the Admin Dashboard before adding items.'
          }
        } else if (Array.isArray(err.errors) && err.errors.length) {
          message = err.errors.map(e => e.msg || e.message || String(e)).join(', ')
        } else if (typeof err.apiError === 'string') {
          message = err.apiError
        } else if (typeof err.message === 'string') {
          message = err.message
        } else if (typeof err.error === 'string') {
          message = err.error
        } else if (typeof err.message === 'object') {
          message = JSON.stringify(err.message)
        }
      }
      const severity = err?.status === 403 || err?.statusCode === 403 ? 'warning' : 'error'
      showToast(message, severity)
    }
  } catch (error) {
    const msg = (error && error.message)
      ? (typeof error.message === 'string' ? error.message : JSON.stringify(error.message))
      : 'Error creating inventory item'
    showToast(msg, 'error')
  } finally {
    setFormSubmitting(false)
  }
}

const handleUpdate = async (data) => {
  setFormSubmitting(true)
  try {
    const result = await dispatch(updateInventoryItem({ id: selectedEntity.id, data }))
    if (updateInventoryItem.fulfilled.match(result)) {
      handleFormClose()
      dispatch(fetchInventory(getFetchParams()))
      showToast('Inventory item updated', 'success')
    } else if (updateInventoryItem.rejected.match(result)) {
      const err = result.payload || result.error
      let message = 'Failed to update inventory item'
      if (err) {
        if (err?.status === 403 || err?.statusCode === 403) {
          if (originalUser?.role === 'CASHIER') {
            message = '🔒 Access denied. You do not have permission to edit inventory items. Please contact your Admin to enable this permission.'
          } else if (originalUser?.role === 'WAREHOUSE_KEEPER') {
            message = '🔒 Access denied. You do not have permission to edit inventory items. Please contact your Admin to enable this permission.'
          } else {
            message = '🔒 Access denied. Please ensure you have the correct scope selected.'
          }
        } else if (Array.isArray(err.errors) && err.errors.length) {
          message = err.errors.map(e => e.msg || e.message || String(e)).join(', ')
        } else if (typeof err.apiError === 'string') {
          message = err.apiError
        } else if (typeof err.message === 'string') {
          message = err.message
        } else if (typeof err.error === 'string') {
          message = err.error
        } else if (typeof err.message === 'object') {
          message = JSON.stringify(err.message)
        }
      }
      const severity = err?.status === 403 || err?.statusCode === 403 ? 'warning' : 'error'
      showToast(message, severity)
    }
  } catch (error) {
    const msg = (error && error.message)
      ? (typeof error.message === 'string' ? error.message : JSON.stringify(error.message))
      : 'Error updating inventory item'
    showToast(msg, 'error')
  } finally {
    setFormSubmitting(false)
  }
}

  const handleDelete = async () => {
    try {
      const result = await dispatch(deleteInventoryItem(selectedEntity.id))
      if (deleteInventoryItem.fulfilled.match(result)) {
        handleConfirmationClose()
        // Clear cache and refresh
        dispatch(fetchInventory(getFetchParams()))
        showToast('Inventory item deleted', 'success')
      } else if (deleteInventoryItem.rejected.match(result)) {
        const err = result.payload || result.error
        const message = err?.message || 'Failed to delete inventory item'
        const severity = err?.status === 403 ? 'warning' : 'error'
        showToast(message, severity)
      }
    } catch (error) {
      const msg = (error && error.message) ? (typeof error.message === 'string' ? error.message : JSON.stringify(error.message)) : 'Error deleting inventory item'
      showToast(msg, 'error')
    }
  }

const handleFormSubmit = (formData) => {
const normNum = (val) => {
  if (val === '' || val === null || val === undefined) return undefined
  const n = Number(val)
  return Number.isNaN(n) ? undefined : n  // correctly returns 0, negatives, etc.
}

  const fallbackScopeType = isEdit && selectedEntity?.scopeType 
    ? String(selectedEntity.scopeType).trim().toUpperCase() 
    : ''
  const fallbackScopeId = isEdit && selectedEntity?.scopeId !== undefined && selectedEntity?.scopeId !== null
    ? String(selectedEntity.scopeId).trim()
    : ''
  const userScopeType = user?.role === 'WAREHOUSE_KEEPER'
    ? 'WAREHOUSE'
    : (user?.role === 'CASHIER' ? 'BRANCH' : '')
  const userScopeId = user?.role === 'WAREHOUSE_KEEPER'
    ? (user?.warehouseId ? String(user.warehouseId) : '')
    : (user?.role === 'CASHIER' ? (user?.branchId ? String(user.branchId) : '') : '')

  const normalized = {
    ...formData,
    scopeId: formData.scopeId !== undefined && formData.scopeId !== null && String(formData.scopeId).trim() !== ''
      ? String(formData.scopeId).trim()
      : fallbackScopeId,
    scopeType: formData.scopeType && String(formData.scopeType).trim() !== ''
      ? String(formData.scopeType).trim().toUpperCase()
      : fallbackScopeType,
    costPrice: normNum(formData.costPrice),
    sellingPrice: normNum(formData.sellingPrice),
    currentStock: normNum(formData.currentStock),
    purchasePrice: normNum(formData.purchasePrice),
  }

  // Apply fallback scope from user role if still empty
  if (!normalized.scopeType || normalized.scopeType === '') {
    normalized.scopeType = fallbackScopeType || userScopeType || null
  }
  if (!normalized.scopeId || normalized.scopeId === '') {
    normalized.scopeId = fallbackScopeId || userScopeId || null
  }

  // Clean up all empty/null/undefined/NaN values
Object.keys(normalized).forEach((key) => {
  const v = normalized[key]
  if (key === 'currentStock') return  // never delete stock, even if 0 or negative
  if (v === '' || v === null || v === undefined || (typeof v === 'number' && Number.isNaN(v))) {
    delete normalized[key]
  }
})

  // EntityFormDialog starts with the complete table row while editing. Never
  // send system-generated, joined, aggregate, or immutable fields back.
  const allowedFields = isEdit
    ? ['name', 'barcode', 'description', 'category', 'unit', 'sellingPrice']
    : [
        'name', 'barcode', 'description', 'category', 'unit',
        'costPrice', 'sellingPrice', 'currentStock',
        'scopeType', 'scopeId',
        'supplierId', 'supplierName', 'purchaseDate', 'purchasePrice',
      ]
  Object.keys(normalized).forEach((key) => {
    if (!allowedFields.includes(key)) delete normalized[key]
  })

  // ── ADMIN scope guard ──────────────────────────────────────────────
  // Admin must select a branch/warehouse before creating items
  if (!isEdit && originalUser?.role === 'ADMIN' && !isAdminMode) {
    if (!normalized.scopeType || !normalized.scopeId) {
      showToast(
        '⚠️ Please select a Scope Type and Scope Name (Branch or Warehouse) before adding an item. If managing a specific branch/warehouse, use the Admin Dashboard to navigate to that scope first.',
        'warning'
      )
      return
    }
  }

  // ── CASHIER / WAREHOUSE_KEEPER scope guard ─────────────────────────
  if (user?.role === 'CASHIER' && !user?.branchId) {
    showToast('Your account is not assigned to a branch. Please contact your Admin.', 'warning')
    return
  }
  if (user?.role === 'WAREHOUSE_KEEPER' && !user?.warehouseId) {
    showToast('Your account is not assigned to a warehouse. Please contact your Admin.', 'warning')
    return
  }

  const requiredFields = isEdit
    ? [{ key: 'name', label: 'Item Name' }]
    : [
        { key: 'name', label: 'Item Name' },
        { key: 'category', label: 'Category' },
        { key: 'costPrice', label: 'Cost Price' },
        { key: 'sellingPrice', label: 'Selling Price' },
        { key: 'currentStock', label: 'Opening Stock' },
      ]

  const missing = requiredFields.filter(f => {
    const v = normalized[f.key]
    return v === undefined || v === null || v === '' || Number.isNaN(v)
  })

  if (missing.length > 0) {
    showToast(`Please fill: ${missing.map(m => m.label).join(', ')}`, 'warning')
    return
  }

  if (isEdit) {
    handleUpdate(normalized)
  } else {
    handleCreate(normalized)
  }
}
  
  // Apply client-side filters (stock, sold, returned) to the server-paginated data
  const displayInventory = useMemo(
    () => applyClientFilters(inventory, { stockFilter, soldFilter, returnedFilter }),
    [inventory, stockFilter, soldFilter, returnedFilter]
  )

  const totalItems = totalFromServer ?? 0
  const totalPages = Math.max(1, Math.ceil(totalItems / rowsPerPage))

const canAddInventory = useMemo(() => {
  if (!user) return false
  if (user.role === 'ADMIN') return true
  if (user.role === 'WAREHOUSE_KEEPER') return hasPermission('WAREHOUSE_INVENTORY_ADD')
  if (user.role === 'CASHIER') return hasPermission('CASHIER_INVENTORY_ADD')
  return false
}, [user, hasPermission])

const canEditInventory = useMemo(() => {
  if (!user) return false
  if (user.role === 'ADMIN') return true
  if (user.role === 'WAREHOUSE_KEEPER') return hasPermission('WAREHOUSE_INVENTORY_EDIT')
  if (user.role === 'CASHIER') return hasPermission('CASHIER_INVENTORY_EDIT')
  return false
}, [user, hasPermission])

  const handlePageChange = (event, newPage) => {
    setPage(newPage)
  }

  const handleRowsPerPageChange = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10))
    setPage(1)
  }

  return (
    <RouteGuard allowedRoles={['ADMIN', 'WAREHOUSE_KEEPER', 'CASHIER']}>
      <DashboardLayout>
        {isAdminMode && scopeInfo && (
          <Box sx={{ 
            bgcolor: 'warning.light', 
            color: 'warning.contrastText', 
            p: 1, 
            textAlign: 'center',
            borderBottom: 1,
            borderColor: 'warning.main'
          }}>
            <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
              🔧 ADMIN MODE: Operating as {scopeInfo.scopeType === 'BRANCH' ? 'Cashier' : 'Warehouse Keeper'} for {scopeInfo.scopeName}
            </Typography>
          </Box>
        )}
        
<Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
  <Typography variant="h5">Inventory Management</Typography>
  <Box sx={{ display: 'flex', gap: 0.5, alignItems: 'center' }}>
    <Button
      variant="outlined"
      startIcon={exportingExcel ? <CircularProgress size={16} /> : <DownloadIcon />}
      onClick={handleExportExcel}
      disabled={exportingExcel}
      size="small"
    >
      Export to Excel
    </Button>
    {canAddInventory && (
      <Button
        variant="outlined"
        startIcon={<UploadIcon />}
        onClick={() => setExcelUploadOpen(true)}
        size="small"
      >
        Import from Excel
      </Button>
    )}
    {canAddInventory && (
      <Button
        variant="contained"
        onClick={handleAdd}
        size="small"
      >
        Add via Purchase Order
      </Button>
    )}
  </Box>
</Box>

        <Card>
          <CardContent>
            <InventoryFilters
              searchTerm={searchTerm}
              setSearchTerm={setSearchTerm}
              categoryFilter={categoryFilter}
              setCategoryFilter={setCategoryFilter}
              stockFilter={stockFilter}
              setStockFilter={setStockFilter}
              scopeFilter={scopeFilter}
              setScopeFilter={setScopeFilter}
              setPage={setPage}
              isAdminMode={isAdminMode}
              user={user}
              selectedWarehouseId={selectedWarehouseId}
              setSelectedWarehouseId={setSelectedWarehouseId}
              selectedBranchId={selectedBranchId}
              setSelectedBranchId={setSelectedBranchId}
              warehousesList={warehousesList}
              branches={branches}
              soldFilter={soldFilter}
              setSoldFilter={setSoldFilter}
              returnedFilter={returnedFilter}
              setReturnedFilter={setReturnedFilter}
              sortBy={sortBy}
              setSortBy={setSortBy}
              sortOrder={sortOrder}
              setSortOrder={setSortOrder}
              clearFilters={clearFilters}
              getFilterSummary={getFilterSummary}
              categories={categories}
              displayInventory={displayInventory}
              page={page}
              rowsPerPage={rowsPerPage}
              totalItems={totalItems}
            />
            {loading ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
                <CircularProgress />
              </Box>
            ) : error ? (
              <Alert severity="error" sx={{ mb: 2 }}>
                {error}
              </Alert>
            ) : (
              <>
              
              <InventoryTable
                displayInventory={displayInventory}
                canEditInventory={canEditInventory}
                user={user}
                getScopeDisplayName={(item) => getScopeDisplayName(item, scopeNameMap)}
                handleEdit={handleEdit}
                handleDeleteClick={handleDeleteClick}
              />

              </>
            )}

            {totalPages > 1 && (
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 1, pt: 1, borderTop: '1px solid', borderColor: 'divider' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Typography variant="body2" color="text.secondary">
                    Rows per page:
                  </Typography>
                  <FormControl size="small" sx={{ minWidth: 80 }}>
                    <Select
                      value={rowsPerPage}
                      onChange={handleRowsPerPageChange}
                      displayEmpty
                    >
                      <MenuItem value={10}>10</MenuItem>
                      <MenuItem value={25}>25</MenuItem>
                      <MenuItem value={50}>50</MenuItem>
                      <MenuItem value={100}>100</MenuItem>
                    </Select>
                  </FormControl>
                </Box>
                
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Typography variant="body2" color="text.secondary">
                    Page {page} of {totalPages}
                  </Typography>
                  <Pagination
                    count={totalPages}
                    page={page}
                    onChange={handlePageChange}
                    color="primary"
                    size="small"
                    showFirstButton
                    showLastButton
                  />
                </Box>
              </Box>
            )}
          </CardContent>
        </Card>

        <EntityFormDialog
          open={formDialogOpen}
          onClose={handleFormClose}
          title={isEdit ? 'Edit Inventory Item' : 'Add Inventory Item'}
         fields={getFields(user, categoriesFromApi, isEdit)}
          validationSchema={inventorySchema}
          initialData={selectedEntity}
          isEdit={isEdit}
          onSubmit={handleFormSubmit}
          loading={formSubmitting}
          error={typeof error === 'string' ? error : error?.message || null}
        />

        <ConfirmationDialog
          open={confirmationDialogOpen}
          onClose={handleConfirmationClose}
          title="Delete Inventory Item"
          message="Are you sure you want to delete this inventory item? This action cannot be undone."
          onConfirm={handleDelete}
          loading={loading}
          severity="error"
        />

        <ExcelUploadDialog
          open={excelUploadOpen}
          onClose={() => setExcelUploadOpen(false)}
          onSuccess={handleExcelUploadSuccess}
          title="Import Inventory from Excel"
          scopeType={user?.role === 'CASHIER' ? 'BRANCH' : user?.role === 'WAREHOUSE_KEEPER' ? 'WAREHOUSE' : 'BRANCH'}
          scopeId={user?.role === 'CASHIER' ? user?.branchId : user?.role === 'WAREHOUSE_KEEPER' ? user?.warehouseId : null}
        />

        <Snackbar
          open={toast.open}
          autoHideDuration={4000}
          onClose={handleToastClose}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        >
          <Alert
            onClose={handleToastClose}
            severity={toast.severity || 'info'}
            variant="filled"
            sx={{ width: '100%' }}
          >
            {toast.message}
          </Alert>
        </Snackbar>
      </DashboardLayout>
    </RouteGuard>
  )
}

export default InventoryPage