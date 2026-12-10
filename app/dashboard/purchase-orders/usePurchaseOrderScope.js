'use client'
import { useEffect, useMemo, useState } from 'react'

export default function usePurchaseOrderScope(originalUser) {
  const [isAdminMode, setIsAdminMode] = useState(false)
  const [urlParams, setUrlParams] = useState({})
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
      setInitialized(true)
    }
  }, [originalUser])

  const user = useMemo(() => {
    if (!isAdminMode || !urlParams.role) return originalUser
    return {
      ...originalUser,
      role: urlParams.role.toUpperCase(),
      branchId: urlParams.scope === 'branch' ? parseInt(urlParams.id) : null,
      warehouseId: urlParams.scope === 'warehouse' ? parseInt(urlParams.id) : null,
      branchName: urlParams.scope === 'branch' ? `Branch ${urlParams.id}` : null,
      warehouseName: urlParams.scope === 'warehouse' ? `Warehouse ${urlParams.id}` : null,
      isAdminMode: true,
    }
  }, [isAdminMode, urlParams, originalUser])

  const scopeInfo = useMemo(() => {
    if (!isAdminMode || !urlParams.role) return null
    return {
      scopeType: urlParams.scope === 'branch' ? 'BRANCH' : 'WAREHOUSE',
      scopeId: urlParams.id,
      scopeName: urlParams.scope === 'branch' ? `Branch ${urlParams.id}` : `Warehouse ${urlParams.id}`,
    }
  }, [isAdminMode, urlParams])

  return { isAdminMode, urlParams, initialized, user, scopeInfo }
}
