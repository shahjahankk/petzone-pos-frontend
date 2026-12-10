'use client'
import React, { useState, useEffect, useCallback, useMemo } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import {
  fetchTransfers,
  fetchTransferStatistics,
  createTransfer,
  updateTransferStatus,
  clearError,
  setPagination
} from '../../store/slices/transfersSlice'
import {
  Box,
  Alert,
  CircularProgress
} from '@mui/material'
import api from '../../../utils/axios'
import DashboardLayout from '../../../components/layout/DashboardLayout'
import RouteGuard from '../../../components/auth/RouteGuard'
import TransferHeader from './components/TransferHeader'
import TransferStatistics from './components/TransferStatistics'
import TransferFilters from './components/TransferFilters'
import TransfersTable from './components/TransfersTable'
import TransferViewDialog from './components/TransferViewDialog'
import CreateTransferDialog from './components/CreateTransferDialog'
import useTransferData from './useTransferData'
import { buildTransferRequest } from './transferHelpers.mjs'

const TransferManagementPage = () => {
  const dispatch = useDispatch()
  const authState = useSelector((state) => state.auth)
  const transferState = useSelector((state) => state.transfers)
  const { user: originalUser, isAuthenticated } = authState
  const { transfers, statistics, loading, error, pagination } = transferState
  
  // URL-based role switching for admin users
  const [urlParams, setUrlParams] = useState({})
  const [isAdminMode, setIsAdminMode] = useState(false)
  
  // Parse URL parameters for role simulation (admin only)
  useEffect(() => {
    if (typeof window !== 'undefined' && originalUser?.role === 'ADMIN') {
      const params = new URLSearchParams(window.location.search)
      const role = params.get('role')
      const scope = params.get('scope')
      const id = params.get('id')
      
      if (role && scope && id) {
        setUrlParams({ role, scope, id })
        setIsAdminMode(true)
      } else {
        setUrlParams({})
        setIsAdminMode(false)
      }
    }
  }, [originalUser])
  
  // Get effective user based on URL parameters or original user
  const effectiveUser = useMemo(() => {
    if (!originalUser) return null
    
    // If admin is simulating another role via URL params
    if (isAdminMode && urlParams.role && originalUser.role === 'ADMIN') {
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
    }
    
    // Return original user for normal access
    return originalUser
  }, [originalUser, isAdminMode, urlParams])
  
  // Get scope info for admin mode
  const scopeInfo = useMemo(() => {
    if (!isAdminMode || !urlParams.role) return null
    
    return {
      scopeType: urlParams.scope === 'branch' ? 'BRANCH' : 'WAREHOUSE',
      scopeId: urlParams.id,
      scopeName: urlParams.scope === 'branch' ? `Branch ${urlParams.id}` : `Warehouse ${urlParams.id}`
    }
  }, [isAdminMode, urlParams])
  
  // Safe user role and ID access
  const currentUserRole = effectiveUser?.role
  const currentBranchId = effectiveUser?.branchId
  const currentWarehouseId = effectiveUser?.warehouseId

  const isReceiverLocation = useCallback((transfer) => {
    if (!transfer) return false
    if (currentUserRole === 'ADMIN') return true
    if (currentUserRole === 'CASHIER') return Number(currentBranchId) === Number(transfer.to_branch_id)
    if (currentUserRole === 'WAREHOUSE_KEEPER') return Number(currentWarehouseId) === Number(transfer.to_warehouse_id)
    return false
  }, [currentUserRole, currentBranchId, currentWarehouseId])
  
  const {
    availableItems,
    setAvailableItems,
    itemsLoading,
    availableBranches,
    availableWarehouses,
    transferSettings,
    loadAvailableItems,
    loadAvailableBranches,
    loadAvailableWarehouses,
    loadTransferSettings
  } = useTransferData({
    effectiveUser,
    currentUserRole,
    currentBranchId,
    currentWarehouseId
  })

  // Local UI state
  const [selectedTransfer, setSelectedTransfer] = useState(null)
  const [viewDialog, setViewDialog] = useState(false)
  const [createDialog, setCreateDialog] = useState(false)
  const [activeTab, setActiveTab] = useState(0)
  const [isClient, setIsClient] = useState(false)

  // Create transfer form state
  const [newTransfer, setNewTransfer] = useState({
    transferType: 'WAREHOUSE',
    fromWarehouseId: '',
    toWarehouseId: '',
    fromBranchId: '',
    toBranchId: '',
    items: [],
    notes: ''
  })
  const [createLoading, setCreateLoading] = useState(false)
  const [createError, setCreateError] = useState(null)

  // Filters
  const [filters, setFilters] = useState({
    status: 'all',
    transferType: 'all',
    startDate: '',
    endDate: '',
    search: ''
  })

  // Initialize client-side rendering
  useEffect(() => {
    setIsClient(true)
  }, [])

  // Load transfers using Redux
  const loadTransfers = useCallback(() => {
    if (!effectiveUser) return

    const params = {
      page: pagination.page,
      limit: pagination.limit,
      ...filters
    }
    
    // Add role-based filtering
    if (currentUserRole === 'CASHIER') {
      params.cashierBranchId = currentBranchId
    } else if (currentUserRole === 'WAREHOUSE_KEEPER') {
      params.warehouseKeeperWarehouseId = currentWarehouseId
    }
    
    dispatch(fetchTransfers(params))
  }, [dispatch, effectiveUser, pagination.page, pagination.limit, filters, currentUserRole, currentBranchId, currentWarehouseId])

  // Load statistics using Redux
  const loadStatistics = useCallback(() => {
    if (!effectiveUser) return
    
    // Only load statistics for ADMIN and WAREHOUSE_KEEPER
    if (currentUserRole === 'CASHIER') return

    const params = {}
    if (filters.startDate) params.startDate = filters.startDate
    if (filters.endDate) params.endDate = filters.endDate
    
    // Add role-based filtering
    if (currentUserRole === 'WAREHOUSE_KEEPER') {
      params.fromWarehouseId = currentWarehouseId
    }
    
    dispatch(fetchTransferStatistics(params))
  }, [dispatch, effectiveUser, filters.startDate, filters.endDate, currentUserRole, currentWarehouseId])


  const handleCreateTransfer = async () => {
    try {
      setCreateLoading(true)
      setCreateError(null)

      const transferData = buildTransferRequest({
        newTransfer,
        currentUserRole,
        transferSettings,
        currentBranchId,
        currentWarehouseId
      })

      const response = await api.post('/transfers', transferData)
      
      if (response.data.success) {
        // Reset form
        setNewTransfer({
          transferType: 'WAREHOUSE',
          fromWarehouseId: '',
          toWarehouseId: '',
          fromBranchId: '',
          toBranchId: '',
          items: [],
          notes: ''
        })
        setCreateDialog(false)
        
        // Reload data
        loadTransfers()
        loadStatistics()
      }
    } catch (error) {
      setCreateError(error.response?.data?.message || error.message || 'Failed to create transfer')
    } finally {
      setCreateLoading(false)
    }
  }

  // Add item to transfer
  const addItemToTransfer = () => {
    setNewTransfer(prev => ({
      ...prev,
      items: [...prev.items, { inventoryItemId: '', quantity: '', search: '' }]
    }))
  }

  // Remove item from transfer
  const removeItemFromTransfer = (index) => {
    setNewTransfer(prev => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index)
    }))
  }

  // Update item in transfer
  const updateTransferItem = (index, field, value) => {
    setNewTransfer(prev => ({
      ...prev,
      items: prev.items.map((item, i) => 
        i === index ? { ...item, [field]: value } : item
      )
    }))
  }

  const updateTransferSearch = (index, search) => {
    setNewTransfer(prev => ({
      ...prev,
      items: prev.items.map((item, i) =>
        i === index ? { ...item, search, inventoryItemId: '' } : item
      )
    }))
  }

  const selectTransferProduct = (index, product) => {
    setNewTransfer(prev => ({
      ...prev,
      items: prev.items.map((item, i) =>
        i === index
          ? { ...item, inventoryItemId: product.id, search: '' }
          : item
      )
    }))
  }

  // Load data when user changes
  useEffect(() => {
    if (!effectiveUser) return
    
    loadTransfers()
    loadStatistics()
    loadTransferSettings()
    
    // Load data based on user role
    if (currentUserRole === 'ADMIN') {
      loadAvailableBranches()
      loadAvailableWarehouses()
    } else if (currentUserRole === 'WAREHOUSE_KEEPER') {
      loadAvailableWarehouses()
      loadAvailableItems('WAREHOUSE', currentWarehouseId)
    } else if (currentUserRole === 'CASHIER') {
      loadAvailableBranches()
      loadAvailableItems('BRANCH', currentBranchId)
    }
  }, [effectiveUser, loadTransfers, loadStatistics, loadTransferSettings, loadAvailableBranches, loadAvailableWarehouses, loadAvailableItems, currentUserRole, currentBranchId, currentWarehouseId])

  // Handle filter changes
  const handleFilterChange = (field, value) => {
    setFilters(prev => ({ ...prev, [field]: value }))
    dispatch(setPagination({ page: 1 }))
  }

  // Handle status update using Redux
  const handleStatusUpdate = async (transferId, newStatus, notes = '') => {
    try {
      const result = await dispatch(updateTransferStatus({ transferId, status: newStatus, notes }))
      
      if (result.type.endsWith('/fulfilled')) {
        loadTransfers()
        loadStatistics()
        setViewDialog(false)
      }
    } catch (err) {
    }
  }

  const handleReceiveTransfer = async (transferId, notes = '') => {
    try {
      const response = await api.put(`/transfers/${transferId}/complete`, { notes })
      if (response.data.success) {
        loadTransfers()
        loadStatistics()
        setViewDialog(false)
      }
    } catch (err) {
    }
  }

  const handleRejectTransfer = async (transferId, notes = '') => {
    try {
      const response = await api.post(`/transfers/${transferId}/reject`, { notes })
      if (response.data.success) {
        loadTransfers()
        loadStatistics()
        setViewDialog(false)
      }
    } catch (err) {
    }
  }

  const handleViewTransfer = async (transfer) => {
    setSelectedTransfer(transfer)
    setViewDialog(true)

    // Load transfer details with items
    try {
      const response = await api.get(`/transfers/${transfer.id}`)
      if (response.data.success) {
        setSelectedTransfer(response.data.data)
      }
    } catch (error) {
    }
  }


  if (!isClient) {
    return (
      <DashboardLayout>
        <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
          <CircularProgress />
        </Box>
      </DashboardLayout>
    )
  }

  // Show error if user is not authenticated
  if (!isAuthenticated || !effectiveUser) {
    return (
      <DashboardLayout>
        <Box sx={{ p: 3 }}>
          <Alert severity="error">
            Authentication required. Please log in to access this page.
          </Alert>
        </Box>
      </DashboardLayout>
    )
  }

  // Show error if user role is not supported
  if (!['ADMIN', 'CASHIER', 'WAREHOUSE_KEEPER'].includes(currentUserRole)) {
    return (
      <DashboardLayout>
        <Box sx={{ p: 3 }}>
          <Alert severity="error">
            Your role ({currentUserRole}) does not have access to transfer management.
          </Alert>
        </Box>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout>
      <RouteGuard allowedRoles={['ADMIN', 'CASHIER', 'WAREHOUSE_KEEPER']}>
        <Box sx={{ p: 3 }}>
          <TransferHeader
            isAdminMode={isAdminMode}
            scopeInfo={scopeInfo}
            onRefresh={() => {
              loadTransfers()
              loadStatistics()
            }}
            onCreate={() => setCreateDialog(true)}
          />

          {/* Statistics */}
          <TransferStatistics statistics={statistics} currentUserRole={currentUserRole} />

          {/* Filters */}
          <TransferFilters filters={filters} handleFilterChange={handleFilterChange} />

          {/* Transfers Table */}
          <TransfersTable
            loading={loading}
            error={error}
            transfers={transfers}
            currentUserRole={currentUserRole}
            isReceiverLocation={isReceiverLocation}
            handleStatusUpdate={handleStatusUpdate}
            handleReceiveTransfer={handleReceiveTransfer}
            handleRejectTransfer={handleRejectTransfer}
            handleViewTransfer={handleViewTransfer}
            setCreateDialog={setCreateDialog}
          />

          {/* View Transfer Dialog */}
          <TransferViewDialog
            viewDialog={viewDialog}
            setViewDialog={setViewDialog}
            selectedTransfer={selectedTransfer}
            isReceiverLocation={isReceiverLocation}
            handleReceiveTransfer={handleReceiveTransfer}
            handleRejectTransfer={handleRejectTransfer}
          />

          {/* Create Transfer Dialog - Role-Based */}
          <CreateTransferDialog
            createDialog={createDialog}
            setCreateDialog={setCreateDialog}
            createError={createError}
            currentUserRole={currentUserRole}
            newTransfer={newTransfer}
            setNewTransfer={setNewTransfer}
            availableBranches={availableBranches}
            availableWarehouses={availableWarehouses}
            effectiveUser={effectiveUser}
            currentBranchId={currentBranchId}
            currentWarehouseId={currentWarehouseId}
            loadAvailableItems={loadAvailableItems}
            setAvailableItems={setAvailableItems}
            availableItems={availableItems}
            itemsLoading={itemsLoading}
            updateTransferSearch={updateTransferSearch}
            selectTransferProduct={selectTransferProduct}
            updateTransferItem={updateTransferItem}
            removeItemFromTransfer={removeItemFromTransfer}
            addItemToTransfer={addItemToTransfer}
            createLoading={createLoading}
            handleCreateTransfer={handleCreateTransfer}
            transferSettings={transferSettings}
          />

        </Box>
      </RouteGuard>
    </DashboardLayout>
  )
}

export default TransferManagementPage