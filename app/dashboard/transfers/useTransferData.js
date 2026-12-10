'use client'
import { useCallback, useState } from 'react'
import api from '../../../utils/axios'
import { transformInventoryItems, transformWarehouses } from './transferHelpers.mjs'

const defaultSettings = {
  allowBranchTransfers: false,
  allowWarehouseTransfers: false,
  requireApproval: true
}

export default function useTransferData({
  effectiveUser,
  currentUserRole,
  currentBranchId,
  currentWarehouseId
}) {
  const [availableItems, setAvailableItems] = useState([])
  const [itemsLoading, setItemsLoading] = useState(false)
  const [availableBranches, setAvailableBranches] = useState([])
  const [availableWarehouses, setAvailableWarehouses] = useState([])
  const [transferSettings, setTransferSettings] = useState(defaultSettings)

  // Load available inventory items for transfer
  const loadAvailableItems = useCallback(async (scopeType, scopeId) => {
    setItemsLoading(true)
    try {
      const response = await api.get('/inventory', {
        params: { scopeType, scopeId, limit: 'all' }
      })
      const items = response.data.data || []

      setAvailableItems(transformInventoryItems(items))
    } catch (error) {
      setAvailableItems([])
    } finally {
      setItemsLoading(false)
    }
  }, [])

  // Load available branches
  const loadAvailableBranches = useCallback(async () => {
    try {
      const response = await api.get('/branches')
      setAvailableBranches(response.data.data || [])
    } catch (error) {
      setAvailableBranches([])
    }
  }, [])

  // Load available warehouses
  const loadAvailableWarehouses = useCallback(async () => {
    try {

      // For warehouse keepers, we need to load ALL warehouses (not just their own)
      // because they need to select destination warehouses for transfers
      let response
      if (currentUserRole === 'WAREHOUSE_KEEPER') {
        // Use forTransfer parameter to get all warehouses
        response = await api.get('/warehouses?forTransfer=true')
      } else {
        response = await api.get('/warehouses')
      }

      const warehouses = response.data.data || []

      // Transform warehouses to ensure proper field names
      setAvailableWarehouses(transformWarehouses(warehouses))
    } catch (error) {
      setAvailableWarehouses([])
    }
  }, [currentUserRole])

  // Load transfer settings for current user's location
  const loadTransferSettings = useCallback(async () => {
    if (!effectiveUser) return

    try {
      if (currentUserRole === 'CASHIER') {
        if (!currentBranchId) {
          setTransferSettings({ allowBranchTransfers: false })
          return
        }

        const response = await api.get(`/branches/${currentBranchId}`)
        if (response.data.success) {
          const branch = response.data.data
          let settings = branch.settings
          if (typeof settings === 'string') {
            try {
              settings = JSON.parse(settings)
            } catch (error) {
              settings = {}
            }
          }

          setTransferSettings({
            allowBranchTransfers: settings?.allowBranchTransfers || false,
            allowBranchToBranchTransfers: settings?.allowBranchToBranchTransfers || false,
            allowBranchToWarehouseTransfers: settings?.allowBranchToWarehouseTransfers || false,
            requireApproval: settings?.requireApprovalForBranchTransfers !== false,
            maxTransferAmount: settings?.maxTransferAmount || 10000
          })
        }
      } else if (currentUserRole === 'WAREHOUSE_KEEPER') {
        if (!currentWarehouseId) {
          setTransferSettings({ allowWarehouseTransfers: false })
          return
        }

        const response = await api.get(`/warehouses/${currentWarehouseId}`)
        if (response.data.success) {
          const warehouse = response.data.data
          let settings = warehouse.settings
          if (typeof settings === 'string') {
            try {
              settings = JSON.parse(settings)
            } catch (error) {
              settings = {}
            }
          }

          setTransferSettings({
            allowWarehouseTransfers: settings?.allowWarehouseTransfers || true,
            allowWarehouseToWarehouseTransfers: settings?.allowWarehouseToWarehouseTransfers || true,
            allowWarehouseToBranchTransfers: settings?.allowWarehouseToBranchTransfers || false,
            requireApproval: settings?.requireApprovalForWarehouseTransfers !== false,
            maxTransferAmount: settings?.maxTransferAmount || 50000
          })
        }
      } else if (currentUserRole === 'ADMIN') {
        // Admin has full access
        setTransferSettings({
          allowBranchTransfers: true,
          allowWarehouseTransfers: true,
          allowBranchToBranchTransfers: true,
          allowWarehouseToWarehouseTransfers: true,
          allowBranchToWarehouseTransfers: true,
          allowWarehouseToBranchTransfers: true,
          requireApproval: false,
          maxTransferAmount: 100000
        })
      }
    } catch (error) {
      // Set default settings based on role
      if (currentUserRole === 'CASHIER') {
        setTransferSettings({ allowBranchTransfers: false })
      } else if (currentUserRole === 'WAREHOUSE_KEEPER') {
        setTransferSettings({ allowWarehouseTransfers: false })
      } else {
        setTransferSettings({})
      }
    }
  }, [effectiveUser, currentUserRole, currentBranchId, currentWarehouseId])

  return {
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
  }
}
