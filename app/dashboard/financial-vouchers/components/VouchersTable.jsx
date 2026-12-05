'use client'
import {
  Box,
  Card,
  CardContent,
  Typography,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  CircularProgress,
  IconButton,
  Tooltip,
  Pagination,
} from '@mui/material'
import {
  Edit,
  Delete,
  CheckCircle,
  Cancel,
  Visibility,
} from '@mui/icons-material'
import { formatCurrency, formatDate, getStatusColor, getTypeColor } from '../financialVoucherHelpers.mjs'

const VouchersTable = ({
  vouchers,
  isLoading,
  totalAmount,
  pagination,
  filters,
  user,
  onView,
  onEdit,
  onAction,
  onPageChange,
}) => {
  return (
    <Card sx={{ borderRadius: 2 }}>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="body2" color="text.secondary">
            Records: {vouchers?.length || 0}
          </Typography>
          <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
            Total Amount: {formatCurrency(totalAmount)}
          </Typography>
        </Box>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell sx={{ fontWeight: 600 }}>Voucher No</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Type</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Category</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Amount</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Payment Method</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Scope</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Created By</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Date</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={10} sx={{ textAlign: 'center', py: 4 }}>
                    <CircularProgress />
                  </TableCell>
                </TableRow>
              ) : vouchers.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={10} sx={{ textAlign: 'center', py: 4 }}>
                    <Typography variant="body1" color="text.secondary">
                      No vouchers found
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                vouchers.map((voucher) => (
                  <TableRow key={voucher.id} hover>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 500 }}>
                        {voucher.voucherNo || 'N/A'}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={voucher.type}
                        color={getTypeColor(voucher.type)}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>{voucher.categoryName || voucher.category}</TableCell>
                    <TableCell>
                      <Typography
                        variant="body2"
                        sx={{
                          fontWeight: 600,
                          color: voucher.type === 'INCOME' ? 'success.main' : 'error.main'
                        }}
                      >
                        {formatCurrency(voucher.amount)}
                      </Typography>
                    </TableCell>
                    <TableCell>{voucher.paymentMethod || 'N/A'}</TableCell>
                    <TableCell>
                      <Chip
                        label={voucher.status}
                        color={getStatusColor(voucher.status)}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">
                        {voucher.scopeType && voucher.scopeId ? `${voucher.scopeType} - ${voucher.scopeId}` : 'N/A'}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">
                        {voucher.userName || 'N/A'}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {voucher.userRole || 'N/A'}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">
                        {formatDate(voucher.createdAt, 'MMM dd, yyyy')}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {formatDate(voucher.createdAt, 'HH:mm')}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', gap: 0.5 }}>
                        <Tooltip title="View Details">
                          <IconButton
                            size="small"
                            onClick={() => onView(voucher)}
                          >
                            <Visibility fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        {voucher.status === 'PENDING' && (
                          <>
                            {/* Edit button - only creator or admin */}
                            {(user.role === 'ADMIN' || voucher.userId === user.id) && (
                              <Tooltip title="Edit">
                                <IconButton
                                  size="small"
                                  onClick={() => onEdit(voucher)}
                                >
                                  <Edit fontSize="small" />
                                </IconButton>
                              </Tooltip>
                            )}
                            {/* Approve/Reject buttons - admin only */}
                            {user.role === 'ADMIN' && (
                              <>
                                <Tooltip title="Approve">
                                  <IconButton
                                    size="small"
                                    color="success"
                                    onClick={() => onAction('approve', voucher)}
                                  >
                                    <CheckCircle fontSize="small" />
                                  </IconButton>
                                </Tooltip>
                                <Tooltip title="Reject">
                                  <IconButton
                                    size="small"
                                    color="error"
                                    onClick={() => onAction('reject', voucher)}
                                  >
                                    <Cancel fontSize="small" />
                                  </IconButton>
                                </Tooltip>
                              </>
                            )}
                          </>
                        )}
                        {/* Delete button - admin only */}
                        {user.role === 'ADMIN' && (
                          <Tooltip title="Delete">
                            <IconButton
                              size="small"
                              color="error"
                              onClick={() => onAction('delete', voucher)}
                            >
                              <Delete fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        )}
                      </Box>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>

        {/* Pagination */}
        {pagination && pagination.pages > 1 && (
          <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}>
            <Pagination
              count={pagination.pages}
              page={filters.page}
              onChange={(event, page) => onPageChange(page)}
              color="primary"
            />
          </Box>
        )}
      </CardContent>
    </Card>
  )
}

export default VouchersTable
