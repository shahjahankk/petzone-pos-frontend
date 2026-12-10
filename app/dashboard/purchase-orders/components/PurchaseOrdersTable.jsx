'use client'
import { formatDisplayDate } from '../../../../utils/displayDates'
import { formatMoney } from '../purchaseOrderHelpers.mjs'
import {
  Alert,
  Badge,
  Box,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  FormControl,
  IconButton,
  MenuItem,
  Pagination,
  Paper,
  Select,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
  Typography
} from '@mui/material'
import {
  Business as BusinessIcon,
  Cancel as CancelIcon,
  CheckCircle as CheckIcon,
  Delete as DeleteIcon,
  Edit as EditIcon,
  Inventory as InventoryIcon,
  Visibility as ViewIcon
} from '@mui/icons-material'

const PurchaseOrdersTable = ({
  loading,
  error,
  purchaseOrders,
  pagination,
  filters,
  user,
  originalUser,
  statusConfig,
  isOpenPoStatus,
  handleViewOrder,
  handleEditOrder,
  handleStatusUpdate,
  setSelectedOrder,
  setDeleteDialogOpen,
  handleLimitChange,
  handlePageChange
}) => {
  return (
  
          <Card>
            <CardContent>
              {loading
                ? <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}><CircularProgress /></Box>
                : error
                  ? <Alert severity="error">{error}</Alert>
                  : (
                    <TableContainer component={Paper}>
                      <Table>
                        <TableHead>
                          <TableRow>
                            <TableCell width={50}>#</TableCell>
                            <TableCell>Order Number</TableCell>
                            <TableCell>Supplier</TableCell>
                            <TableCell>Scope</TableCell>
                            <TableCell>Order Date</TableCell>
                            <TableCell>Expected Delivery</TableCell>
                            <TableCell>Status</TableCell>
                            <TableCell align="right">Total Cost</TableCell>
                            <TableCell>Items</TableCell>
                            <TableCell>Actions</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {purchaseOrders.map((order, index) => {
                            const raw         = order.status ?? order.order_status ?? order.orderStatus ?? ''
                            const orderStatus = (raw && String(raw) !== 'null' && String(raw) !== 'undefined') ? String(raw).trim().toUpperCase() : 'PENDING'
                            const cfg         = statusConfig[orderStatus]
                            const canEdit     =
                              user?.role === 'ADMIN' ||
                              (isOpenPoStatus(orderStatus) && (
                                (user?.role === 'WAREHOUSE_KEEPER' && order.scopeType === 'WAREHOUSE' && order.scopeId === user.warehouseId) ||
                                (user?.role === 'CASHIER'          && order.scopeType === 'BRANCH'    && order.scopeId === user.branchId)
                              ))
  
                            return (
                              <TableRow key={order.id} hover>
                                <TableCell><Typography variant="body2" color="text.secondary">{((pagination.page - 1) * pagination.limit) + index + 1}</Typography></TableCell>
                                <TableCell><Typography variant="body2" fontWeight="medium">{order.orderNumber}</Typography></TableCell>
                                <TableCell>
                                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <BusinessIcon color="primary" fontSize="small" />
                                    <Box>
                                      <Typography variant="body2" fontWeight="medium">{order.supplierName}</Typography>
                                      <Typography variant="caption" color="text.secondary">{order.supplierContact}</Typography>
                                    </Box>
                                  </Box>
                                </TableCell>
                                <TableCell>
                                  <Chip label={order.scopeName || order.scopeType || 'Unknown'} size="small"
                                    color={order.scopeType === 'BRANCH' ? 'primary' : 'secondary'} variant="outlined" />
                                </TableCell>
                                <TableCell><Typography variant="body2">{formatDisplayDate(order.orderDate)}</Typography></TableCell>
                                <TableCell>
                                  {order.expectedDelivery
                                    ? <Typography variant="body2">{formatDisplayDate(order.expectedDelivery)}</Typography>
                                    : <Typography variant="body2" color="text.secondary">-</Typography>}
                                </TableCell>
                                <TableCell><Chip icon={cfg?.icon} label={cfg?.label || orderStatus} color={cfg?.color || 'default'} size="small" /></TableCell>
                                <TableCell align="right"><Typography variant="body2" fontWeight="medium">{formatMoney(order.totalAmount)}</Typography></TableCell>
                                <TableCell><Badge badgeContent={order.items?.length || 0} color="primary"><InventoryIcon /></Badge></TableCell>
                                <TableCell>
                                  <Box sx={{ display: 'flex', gap: 0.5 }}>
                                    <Tooltip title="View Details">
                                      <IconButton size="small" onClick={() => handleViewOrder(order)} color="primary"><ViewIcon /></IconButton>
                                    </Tooltip>
                                    {canEdit && (
                                      <Tooltip title="Edit Order">
                                        <IconButton size="small" onClick={() => handleEditOrder(order)} color="primary"><EditIcon /></IconButton>
                                      </Tooltip>
                                    )}
                                    {(user?.role === 'ADMIN' || originalUser?.role === 'ADMIN') && isOpenPoStatus(orderStatus) && (
                                      <>
                                        <Tooltip title="Mark Completed">
                                          <IconButton size="small" onClick={() => handleStatusUpdate(order.id, 'COMPLETED')} color="success"><CheckIcon /></IconButton>
                                        </Tooltip>
                                        <Tooltip title="Cancel">
                                          <IconButton size="small" onClick={() => handleStatusUpdate(order.id, 'CANCELLED')} color="error"><CancelIcon /></IconButton>
                                        </Tooltip>
                                        <Tooltip title="Delete">
                                          <IconButton size="small" onClick={() => { setSelectedOrder(order); setDeleteDialogOpen(true) }} color="error"><DeleteIcon /></IconButton>
                                        </Tooltip>
                                      </>
                                    )}
                                  </Box>
                                </TableCell>
                              </TableRow>
                            )
                          })}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  )}
  
  {/* Pagination */}
  {pagination.total > 0 && (
    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 2, flexWrap: 'wrap', gap: 1 }}>
      
      {/* Rows per page */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <Typography variant="body2" color="text.secondary">Rows per page:</Typography>
        <FormControl size="small" sx={{ minWidth: 80 }}>
          <Select
            value={filters.limit || 10}
            onChange={handleLimitChange}
          >
            <MenuItem value={10}>10</MenuItem>
            <MenuItem value={25}>25</MenuItem>
            <MenuItem value={50}>50</MenuItem>
            <MenuItem value={100}>100</MenuItem>
          </Select>
        </FormControl>
      </Box>
  
      {/* Page info + controls */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
        <Typography variant="body2" color="text.secondary">
          Page {pagination.page} of {pagination.totalPages} ({pagination.total} orders)
        </Typography>
        <Pagination
          count={pagination.totalPages}
          page={pagination.page}
          onChange={handlePageChange}
          color="primary"
          showFirstButton
          showLastButton
          disabled={pagination.totalPages <= 1}
        />
      </Box>
  
    </Box>
  )}
            </CardContent>
          </Card>
  )
}

export default PurchaseOrdersTable
