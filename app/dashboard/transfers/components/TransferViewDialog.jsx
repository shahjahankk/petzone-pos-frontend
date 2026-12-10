'use client'
import {
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Grid,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography
} from '@mui/material'
import {
  TaskAlt as ReceiveIcon,
  Cancel as RejectIcon
} from '@mui/icons-material'
import { getStatusColor, getTransferTypeDisplay } from '../transferHelpers.mjs'

const TransferViewDialog = ({
  viewDialog,
  setViewDialog,
  selectedTransfer,
  isReceiverLocation,
  handleReceiveTransfer,
  handleRejectTransfer
}) => {
  return (
  
            <Dialog
              open={viewDialog}
              onClose={() => setViewDialog(false)}
              maxWidth="md"
              fullWidth
            >
              <DialogTitle>
                Transfer Details - {selectedTransfer?.transfer_number}
              </DialogTitle>
              <DialogContent>
                {selectedTransfer && (
                  <Box>
                    <Grid container spacing={2} sx={{ mb: 2 }}>
                      <Grid item xs={6}>
                        <Typography variant="subtitle2" color="textSecondary">
                          From:
                        </Typography>
                        <Typography variant="body1">
                          {selectedTransfer.from_branch_name || selectedTransfer.from_warehouse_name || 'Unknown'}
                        </Typography>
                      </Grid>
                      <Grid item xs={6}>
                        <Typography variant="subtitle2" color="textSecondary">
                          To:
                        </Typography>
                        <Typography variant="body1">
                          {selectedTransfer.to_branch_name || selectedTransfer.to_warehouse_name || 'Unknown'}
                        </Typography>
                      </Grid>
                      <Grid item xs={6}>
                        <Typography variant="subtitle2" color="textSecondary">
                          Transfer Type:
                        </Typography>
                        <Typography variant="body1">
                          {getTransferTypeDisplay(selectedTransfer.transfer_type)}
                        </Typography>
                      </Grid>
                      <Grid item xs={6}>
                        <Typography variant="subtitle2" color="textSecondary">
                          Status:
                        </Typography>
                        <Chip 
                          label={selectedTransfer.status} 
                          color={getStatusColor(selectedTransfer.status)}
                          size="small"
                        />
                      </Grid>
                      <Grid item xs={6}>
                        <Typography variant="subtitle2" color="textSecondary">
                          Initiated By:
                        </Typography>
                        <Typography variant="body1">
                          {selectedTransfer.created_by_name || 'Unknown'}
                        </Typography>
                      </Grid>
                    </Grid>
  
                    <Divider sx={{ my: 2 }} />
  
                    <Typography variant="h6" gutterBottom>
                      Transfer Items
                    </Typography>
                    
                    {/* Debug info */}
                    {process.env.NODE_ENV === 'development' && (
                      <Box sx={{ mb: 2, p: 1, bgcolor: 'grey.100', borderRadius: 1 }}>
                        <Typography variant="caption" color="textSecondary">
                          Debug: Transfer ID: {selectedTransfer.id}, Items count: {selectedTransfer.items?.length || 0}
                        </Typography>
                        {selectedTransfer.items && selectedTransfer.items.length > 0 && (
                          <Typography variant="caption" color="textSecondary" display="block">
                            Items: {JSON.stringify(selectedTransfer.items.map(item => ({ id: item.id, name: item.item_name, quantity: item.quantity })))}
                          </Typography>
                        )}
                      </Box>
                    )}
                    
                    <TableContainer>
                      <Table size="small">
                        <TableHead>
                          <TableRow>
                            <TableCell>Item</TableCell>
                            <TableCell>SKU</TableCell>
                            <TableCell align="right">Quantity</TableCell>
                            <TableCell align="right">Category</TableCell>
                            <TableCell align="right">Current Stock</TableCell>
                            <TableCell align="right">Status</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {selectedTransfer.items && selectedTransfer.items.length > 0 ? (
                            selectedTransfer.items.map((item) => (
                              <TableRow key={item.id}>
                                <TableCell>{item.item_name || item.name}</TableCell>
                                <TableCell>{item.sku}</TableCell>
                                <TableCell align="right">{item.quantity}</TableCell>
                                <TableCell align="right">{item.category}</TableCell>
                                <TableCell align="right">{item.current_stock}</TableCell>
                                <TableCell align="right">
                                  <Chip 
                                    label={selectedTransfer.status === 'approved' ? 'Approved' : 'Pending'} 
                                    color={selectedTransfer.status === 'approved' ? 'success' : 'warning'} 
                                    size="small"
                                  />
                                </TableCell>
                              </TableRow>
                            ))
                          ) : (
                            <TableRow>
                              <TableCell colSpan={6} sx={{ textAlign: 'center', py: 2 }}>
                                <Typography variant="body2" color="text.secondary">
                                  No transfer items found
                                </Typography>
                              </TableCell>
                            </TableRow>
                          )}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  </Box>
                )}
              </DialogContent>
              <DialogActions>
                {(selectedTransfer?.status === 'approved' || selectedTransfer?.status === 'APPROVED') && isReceiverLocation(selectedTransfer) && (
                  <>
                    <Button
                      variant="contained"
                      color="success"
                      startIcon={<ReceiveIcon />}
                      onClick={() => handleReceiveTransfer(selectedTransfer.id)}
                    >
                      Receive
                    </Button>
                    <Button
                      variant="outlined"
                      color="error"
                      startIcon={<RejectIcon />}
                      onClick={() => handleRejectTransfer(selectedTransfer.id)}
                    >
                      Reject & Return
                    </Button>
                  </>
                )}
                <Button onClick={() => setViewDialog(false)}>
                  Close
                </Button>
              </DialogActions>
            </Dialog>
  )
}

export default TransferViewDialog
