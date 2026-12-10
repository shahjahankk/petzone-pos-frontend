'use client'
import { formatDisplayDate } from '../../../../utils/displayDates'
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  IconButton,
  Paper,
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
  Add as AddIcon,
  Visibility as ViewIcon,
  CheckCircle as ApproveIcon,
  TaskAlt as ReceiveIcon,
  Cancel as RejectIcon,
  Inventory as InventoryIcon
} from '@mui/icons-material'
import { getStatusColor, getTransferTypeDisplay } from '../transferHelpers.mjs'

  const TransfersTable = ({
  loading,
  error,
  transfers,
  currentUserRole,
  isReceiverLocation,
  handleStatusUpdate,
  handleReceiveTransfer,
  handleRejectTransfer,
  handleViewTransfer,
  setCreateDialog
}) => {
    if (loading) {
      return (
        <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
          <CircularProgress />
        </Box>
      )
    }

    if (error) {
      return (
        <Alert severity="error" sx={{ m: 2 }}>
          {error}
        </Alert>
      )
    }

    return (
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Transfer #</TableCell>
              <TableCell>Type</TableCell>
              <TableCell>From</TableCell>
              <TableCell>To</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Initiated By</TableCell>
              <TableCell>Created</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {transfers && transfers.length > 0 ? (
              transfers.map((transfer) => (
                <TableRow key={transfer.id}>
                  <TableCell>
                    <Typography variant="body2" sx={{ fontFamily: 'monospace' }}>
                      {transfer.transfer_number}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">
                      {getTransferTypeDisplay(transfer.transfer_type)}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">
                      {transfer.from_branch_name || transfer.from_warehouse_name || 'Unknown'}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">
                      {transfer.to_branch_name || transfer.to_warehouse_name || 'Unknown'}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Chip 
                      label={transfer.status} 
                      color={getStatusColor(transfer.status)}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">
                      {transfer.created_by_name || 'Unknown'}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">
                      {formatDisplayDate(transfer.created_at)}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', gap: 1 }}>
                      <Tooltip title="View Details">
                        <IconButton
                          size="small"
                          onClick={() => handleViewTransfer(transfer)}
                        >
                          <ViewIcon />
                        </IconButton>
                      </Tooltip>
                      
                      {(transfer.status === 'pending' || transfer.status === 'PENDING') && currentUserRole === 'ADMIN' && (
                        <>
                          <Tooltip title="Approve">
                            <IconButton
                              size="small"
                              color="success"
                              onClick={() => handleStatusUpdate(transfer.id, 'APPROVED')}
                            >
                              <ApproveIcon />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Reject">
                            <IconButton
                              size="small"
                              color="error"
                              onClick={() => handleStatusUpdate(transfer.id, 'REJECTED')}
                            >
                              <RejectIcon />
                            </IconButton>
                          </Tooltip>
                        </>
                      )}

                      {(transfer.status === 'approved' || transfer.status === 'APPROVED') && isReceiverLocation(transfer) && (
                        <>
                          <Tooltip title="Receive Transfer">
                            <IconButton
                              size="small"
                              color="success"
                              onClick={() => handleReceiveTransfer(transfer.id)}
                            >
                              <ReceiveIcon />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Reject and Return to Sender">
                            <IconButton
                              size="small"
                              color="error"
                              onClick={() => handleRejectTransfer(transfer.id)}
                            >
                              <RejectIcon />
                            </IconButton>
                          </Tooltip>
                        </>
                      )}
                    </Box>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={8} sx={{ textAlign: 'center', py: 4 }}>
                  <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
                    <InventoryIcon sx={{ fontSize: 48, color: 'text.secondary' }} />
                    <Typography variant="h6" color="text.secondary">
                      No transfers found
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {currentUserRole === 'CASHIER' && 'You haven\'t created any branch transfers yet.'}
                      {currentUserRole === 'WAREHOUSE_KEEPER' && 'You haven\'t created any warehouse transfers yet.'}
                      {currentUserRole === 'ADMIN' && 'No transfers have been created yet.'}
                    </Typography>
                    <Button
                      variant="contained"
                      startIcon={<AddIcon />}
                      onClick={() => setCreateDialog(true)}
                      sx={{ mt: 1 }}
                    >
                      Create Your First Transfer
                    </Button>
                  </Box>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
    )
  }

export default TransfersTable
