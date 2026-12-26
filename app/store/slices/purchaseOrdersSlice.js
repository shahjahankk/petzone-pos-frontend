import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import api from '../../../utils/axios'

// Async thunks for purchase orders
export const fetchPurchaseOrders = createAsyncThunk(
  'purchaseOrders/fetchPurchaseOrders',
  async (filters, { rejectWithValue }) => {
    try {
      const response = await api.get('/purchase-orders', {
        params: {
          search:        filters.search        || '',
          status:        filters.status        || '',
          supplierId:    filters.supplierId    || '',
          orderDateFrom: filters.orderDateFrom || '',
          orderDateTo:   filters.orderDateTo   || '',
          page:          filters.page          || 1,
          limit:         filters.limit         || 10,
          // ✅ scope params for admin simulation and role-based filtering
          ...(filters.scopeType && { scopeType: filters.scopeType }),
          ...(filters.scopeId   && { scopeId:   String(filters.scopeId) }),
        }
      })
      return response.data
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message)
    }
  }
)

export const updatePurchaseOrder = createAsyncThunk(
  'purchaseOrders/updatePurchaseOrder',
  async ({ id, orderData }, { rejectWithValue }) => {
    try {
      const response = await api.put(`/purchase-orders/${id}`, orderData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);
export const fetchPurchaseOrder = createAsyncThunk(
  'purchaseOrders/fetchPurchaseOrder',
  async (id, { rejectWithValue }) => {
    try {
      const response = await api.get(`/purchase-orders/${id}`)
      return response.data
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message)
    }
  }
)

export const createPurchaseOrder = createAsyncThunk(
  'purchaseOrders/createPurchaseOrder',
  async (orderData, { rejectWithValue }) => {
    try {
      const response = await api.post('/purchase-orders', orderData)
      return response.data
    } catch (error) {
      const d = error.response?.data
      const msg =
        (typeof d === 'string' && d) ||
        (d && typeof d.message === 'string' && d.message) ||
        (d && typeof d.error === 'string' && d.error) ||
        error.message
      return rejectWithValue(msg)
    }
  }
)

export const updatePurchaseOrderStatus = createAsyncThunk(
  'purchaseOrders/updatePurchaseOrderStatus',
  async ({ id, status, actualDelivery }, { rejectWithValue }) => {
    try {
      const response = await api.put(`/purchase-orders/${id}/status`, {
        status,
        actualDelivery
      })
      return response.data
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message)
    }
  }
)

export const deletePurchaseOrder = createAsyncThunk(
  'purchaseOrders/deletePurchaseOrder',
  async (id, { rejectWithValue }) => {
    try {
      const response = await api.delete(`/purchase-orders/${id}`)
      return response.data
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message)
    }
  }
)

export const fetchSuppliers = createAsyncThunk(
  'purchaseOrders/fetchSuppliers',
  async (params = {}, { rejectWithValue }) => {
    try {
      const queryParams = new URLSearchParams()
      
      // Add all parameters to query string
      Object.keys(params).forEach(key => {
        if (params[key] !== null && params[key] !== undefined && params[key] !== '') {
          queryParams.append(key, params[key])
        }
      })
      
      const response = await api.get(`/purchase-orders/suppliers?${queryParams.toString()}`)
      return response.data
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message)
    }
  }
)

// Initial state
const initialState = {
  data: [],
  suppliers: [],
  currentOrder: null,
  loading: false,
  suppliersLoading: false,
  error: null,
  suppliersError: null,
  pagination: {
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0
  },
  filters: {
    supplierId: '',
    scopeType: '',
    scopeId: '',
    status: '',
    orderDateFrom: '',
    orderDateTo: '',
    search: '',
    page:          1,  
    limit:         10,
  }
}

// Purchase orders slice
const purchaseOrdersSlice = createSlice({
  name: 'purchaseOrders',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null
      state.suppliersError = null
    },
    setFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload }
    },
    clearFilters: (state) => {
      state.filters = {
        ...state.filters,
        supplierId: '',
        status: '',
        orderDateFrom: '',
        orderDateTo: '',
        search: '',
        page: 1,
        limit: state.filters.limit || 10
      }
    },
    setPagination: (state, action) => {
      state.pagination = { ...state.pagination, ...action.payload }
    },
    clearCurrentOrder: (state) => {
      state.currentOrder = null
    }
  },
  extraReducers: (builder) => {
    builder
      // Fetch purchase orders
      .addCase(fetchPurchaseOrders.pending, (state) => {
        state.loading = true
        state.error = null
      })
// AFTER
.addCase(fetchPurchaseOrders.fulfilled, (state, action) => {
  state.loading = false
  state.data = action.payload.data || []
  state.pagination = {
    page:       action.payload.page                                          || 1,
    limit:      action.payload.limit                                         || 20,
    total:      action.payload.total                                         || 0,
    totalPages: action.payload.totalPages || action.payload.pages            || 0  // ✅ handle both
  }
})
      .addCase(fetchPurchaseOrders.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      
      // Fetch single purchase order
      .addCase(fetchPurchaseOrder.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchPurchaseOrder.fulfilled, (state, action) => {
        state.loading = false
        state.currentOrder = action.payload.data
      })
      .addCase(fetchPurchaseOrder.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      
      // Create purchase order
      .addCase(createPurchaseOrder.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(createPurchaseOrder.fulfilled, (state, action) => {
        state.loading = false
        state.data.unshift(action.payload.data)
      })
      .addCase(createPurchaseOrder.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      
      // Update purchase order status
      .addCase(updatePurchaseOrderStatus.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(updatePurchaseOrderStatus.fulfilled, (state, action) => {
        state.loading = false
        const index = state.data.findIndex(order => order.id === action.payload.data.id)
        if (index !== -1) {
          state.data[index] = action.payload.data
        }
        if (state.currentOrder && state.currentOrder.id === action.payload.data.id) {
          state.currentOrder = action.payload.data
        }
      })
      .addCase(updatePurchaseOrderStatus.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      
      // Delete purchase order
      .addCase(deletePurchaseOrder.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(deletePurchaseOrder.fulfilled, (state, action) => {
        state.loading = false
        state.data = state.data.filter(order => order.id !== action.payload.id)
      })
      .addCase(deletePurchaseOrder.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      
      // Fetch suppliers
      .addCase(fetchSuppliers.pending, (state) => {
        state.suppliersLoading = true
        state.suppliersError = null
      })
      .addCase(fetchSuppliers.fulfilled, (state, action) => {
        state.suppliersLoading = false
        state.suppliers = action.payload.data || []
      })
      .addCase(fetchSuppliers.rejected, (state, action) => {
        state.suppliersLoading = false
        state.suppliersError = action.payload
      })
      // Update purchase order
.addCase(updatePurchaseOrder.pending, (state) => {
  state.loading = true;
  state.error = null;
})
.addCase(updatePurchaseOrder.fulfilled, (state, action) => {
  state.loading = false;
  const index = state.data.findIndex(order => order.id === action.payload.data.id);
  if (index !== -1) {
    state.data[index] = action.payload.data;
  }
  if (state.currentOrder && state.currentOrder.id === action.payload.data.id) {
    state.currentOrder = action.payload.data;
  }
})
.addCase(updatePurchaseOrder.rejected, (state, action) => {
  state.loading = false;
  state.error = action.payload;
})
  }
})

export const {
  clearError,
  setFilters,
  clearFilters,
  setPagination,
  clearCurrentOrder
} = purchaseOrdersSlice.actions

export default purchaseOrdersSlice.reducer
