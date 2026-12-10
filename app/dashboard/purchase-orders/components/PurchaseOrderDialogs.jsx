'use client'
import { formatDisplayDate } from '../../../../utils/displayDates'
import { formatMoney } from '../purchaseOrderHelpers.mjs'
import {
  Alert,
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  IconButton,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  alpha
} from '@mui/material'
import { Close as CloseIcon } from '@mui/icons-material'
import { FormHeader, TotalBar, PaymentFields, ActionButtons, HeaderFields } from './PurchaseOrderFormParts'
import { OrderItemsTable } from './OrderItemsTable'

const PurchaseOrderDialogs = ({
  formDialogOpen,
  setFormDialogOpen,
  dialogPaperProps,
  submitError,
  setSubmitError,
  formData,
  formErrors,
  suppliers,
  isScopeTypeLocked,
  handleFieldChange,
  totalAmount,
  itemsTableProps,
  handleSubmit,
  isSubmitting,
  selectedRows,
  deleteSelectedRows,
  addItem,
  editDialogOpen,
  setEditDialogOpen,
  resetForm,
  editingOrder,
  handleUpdateSubmit,
  viewDialogOpen,
  setViewDialogOpen,
  selectedOrder,
  statusConfig,
  deleteDialogOpen,
  setDeleteDialogOpen,
  handleDeleteOrder
}) => {
  return (
    <>
              <Dialog open={formDialogOpen} onClose={() => setFormDialogOpen(false)} maxWidth={false} fullWidth PaperProps={dialogPaperProps}>
                <FormHeader title="Create Purchase Order" onClose={() => setFormDialogOpen(false)} />
                <DialogContent sx={{ pt: 3, pb: 2, overflow: 'hidden', display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
                  <Box sx={{ overflowY: 'auto', overflowX: 'visible', flex: 1, minHeight: 520 }}>
                    {submitError && (
                      <Alert severity="error" sx={{ mb: 2 }} onClose={() => setSubmitError(null)}>{submitError}</Alert>
                    )}
                    <HeaderFields
                      formData={formData} formErrors={formErrors} suppliers={suppliers}
                      isScopeTypeLocked={isScopeTypeLocked} onFieldChange={handleFieldChange}
                    />
                    <PaymentFields formData={formData} totalAmount={totalAmount} onFieldChange={handleFieldChange} />
                    <OrderItemsTable {...itemsTableProps} />
                    <TotalBar totalAmount={totalAmount} />
                  </Box>
                </DialogContent>
                <ActionButtons
                  onCancel={() => setFormDialogOpen(false)} onSubmit={handleSubmit}
                  submitLabel="Create Order" loadingLabel="Creating..."
                  isSubmitting={isSubmitting} selectedRows={selectedRows}
                  onDeleteSelected={deleteSelectedRows} onAddItem={() => addItem()}
                />
              </Dialog>
      
              {/* ── Edit Dialog ───────────────────────────────────────────────── */}
              <Dialog open={editDialogOpen} onClose={() => { setEditDialogOpen(false); resetForm() }} maxWidth={false} fullWidth PaperProps={dialogPaperProps}>
                <FormHeader title={`Edit Purchase Order #${editingOrder?.orderNumber}`} onClose={() => { setEditDialogOpen(false); resetForm() }} />
                <DialogContent sx={{ pt: 3, pb: 2, overflow: 'hidden', display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
                  <Box sx={{ overflowY: 'auto', overflowX: 'visible', flex: 1, minHeight: 520 }}>
                    {submitError && (
                      <Alert severity="error" sx={{ mb: 2 }} onClose={() => setSubmitError(null)}>{submitError}</Alert>
                    )}
                    <HeaderFields
                      formData={formData} formErrors={formErrors} suppliers={suppliers}
                      isScopeTypeLocked={isScopeTypeLocked} onFieldChange={handleFieldChange}
                    />
                    <PaymentFields formData={formData} totalAmount={totalAmount} onFieldChange={handleFieldChange} />
                    <OrderItemsTable {...itemsTableProps} />
                    <TotalBar totalAmount={totalAmount} />
                  </Box>
                </DialogContent>
                <ActionButtons
                  onCancel={() => { setEditDialogOpen(false); resetForm() }} onSubmit={handleUpdateSubmit}
                  submitLabel="Update Order" loadingLabel="Updating..."
                  isSubmitting={isSubmitting} selectedRows={selectedRows}
                  onDeleteSelected={deleteSelectedRows} onAddItem={() => addItem()}
                />
              </Dialog>
      
              {/* ── View Dialog ───────────────────────────────────────────────── */}
              <Dialog open={viewDialogOpen} onClose={() => setViewDialogOpen(false)} maxWidth="lg" fullWidth>
                <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: 1, borderColor: 'divider', pb: 2 }}>
                  <Typography variant="h5" component="span" fontWeight="bold" sx={{ display: 'block' }}>Purchase Order Details</Typography>
                  <IconButton onClick={() => setViewDialogOpen(false)} size="small"><CloseIcon /></IconButton>
                </DialogTitle>
                <DialogContent sx={{ pt: 3 }}>
                  {selectedOrder && (
                    <Box>
                      <Paper elevation={0} sx={{ p: 2, mb: 3, bgcolor: (t) => alpha(t.palette.primary.main, 0.04), borderRadius: 2 }}>
                        <Grid container spacing={2}>
                          <Grid item xs={12} md={6}>
                            <Typography variant="subtitle2" color="text.secondary" gutterBottom>Order Information</Typography>
                            <Stack spacing={1}>
                              {[['Order Number', selectedOrder.orderNumber], ['Supplier', selectedOrder.supplierName], ['Contact', selectedOrder.supplierContact], ['Phone', selectedOrder.supplierPhone], ['Email', selectedOrder.supplierEmail]].map(([l, v]) => (
                                <Box key={l} sx={{ display: 'flex', gap: 1 }}>
                                  <Typography variant="body2" fontWeight="bold" sx={{ minWidth: 100 }}>{l}:</Typography>
                                  <Typography variant="body2">{v}</Typography>
                                </Box>
                              ))}
                            </Stack>
                          </Grid>
                          <Grid item xs={12} md={6}>
                            <Typography variant="subtitle2" color="text.secondary" gutterBottom>Order Details</Typography>
                            <Stack spacing={1}>
                              <Box sx={{ display: 'flex', gap: 1 }}>
                                <Typography variant="body2" fontWeight="bold" sx={{ minWidth: 100 }}>Scope:</Typography>
                                <Chip label={selectedOrder.scopeName || selectedOrder.scopeType || 'Unknown'} size="small"
                                  color={selectedOrder.scopeType === 'BRANCH' ? 'primary' : 'secondary'} variant="outlined" />
                              </Box>
                              <Box sx={{ display: 'flex', gap: 1 }}>
                                <Typography variant="body2" fontWeight="bold" sx={{ minWidth: 100 }}>Order Date:</Typography>
                                <Typography variant="body2">{formatDisplayDate(selectedOrder.orderDate)}</Typography>
                              </Box>
                              <Box sx={{ display: 'flex', gap: 1 }}>
                                <Typography variant="body2" fontWeight="bold" sx={{ minWidth: 100 }}>Status:</Typography>
                                {(() => { const raw = selectedOrder.status ?? selectedOrder.order_status ?? ''; const k = (raw && String(raw) !== 'null') ? String(raw).trim().toUpperCase() : 'PENDING'; const c = statusConfig[k]; return <Chip icon={c?.icon} label={c?.label || k} color={c?.color || 'default'} size="small" /> })()}
                              </Box>
                              <Box sx={{ display: 'flex', gap: 1 }}>
                                <Typography variant="body2" fontWeight="bold" sx={{ minWidth: 100 }}>Total Cost:</Typography>
                                <Typography variant="body2" fontWeight="bold" color="primary.main">{formatMoney(selectedOrder.totalAmount)}</Typography>
                              </Box>
                            </Stack>
                          </Grid>
                        </Grid>
                      </Paper>
                      {selectedOrder.notes && (
                        <Paper elevation={0} sx={{ p: 2, mb: 3, bgcolor: (t) => alpha(t.palette.info.main, 0.04), borderRadius: 2 }}>
                          <Typography variant="subtitle2" color="text.secondary" gutterBottom>Notes</Typography>
                          <Typography variant="body2">{selectedOrder.notes}</Typography>
                        </Paper>
                      )}
                      <Typography variant="h6" fontWeight="bold" gutterBottom sx={{ mt: 2 }}>Order Items</Typography>
                      <TableContainer component={Paper} variant="outlined">
                        <Table size="small">
                          <TableHead>
                            <TableRow>
                              <TableCell width={50}>#</TableCell>
                              <TableCell>Item Name</TableCell>
                              <TableCell>SKU</TableCell>
                              <TableCell>Category</TableCell>
                              <TableCell align="right">Qty</TableCell>
                              <TableCell align="right">Cost Price</TableCell>
                              <TableCell align="right">Selling Price</TableCell>
                              <TableCell align="right">Total Cost</TableCell>
                            </TableRow>
                          </TableHead>
                          <TableBody>
                            {selectedOrder.items?.map((item, i) => (
                              <TableRow key={i} hover>
                                <TableCell><Typography variant="body2" color="text.secondary">{i + 1}</Typography></TableCell>
                                <TableCell>
                                  <Typography variant="body2" fontWeight="medium">{item.itemName}</Typography>
                                  {item.itemDescription && <Typography variant="caption" color="text.secondary">{item.itemDescription}</Typography>}
                                </TableCell>
                                <TableCell><Typography variant="body2">{item.itemSku || '-'}</Typography></TableCell>
                                <TableCell><Chip label={item.itemCategory || 'General'} size="small" variant="outlined" /></TableCell>
                                <TableCell align="right">{item.quantityOrdered}</TableCell>
                                <TableCell align="right">{formatMoney(item.unitPrice)}</TableCell>
                                <TableCell align="right">
                                  {item.sellingPrice != null
                                    ? <Typography variant="body2" color="success.main" fontWeight={600}>{formatMoney(item.sellingPrice)}</Typography>
                                    : <Typography variant="body2" color="text.disabled">—</Typography>}
                                </TableCell>
                                <TableCell align="right">{formatMoney(item.totalPrice)}</TableCell>
                              </TableRow>
                            ))}
                            <TableRow>
                              <TableCell colSpan={7} align="right"><Typography variant="body2" fontWeight="bold">Grand Total Cost:</Typography></TableCell>
                              <TableCell align="right"><Typography variant="body2" fontWeight="bold" color="primary.main">{formatMoney(selectedOrder.totalAmount)}</Typography></TableCell>
                            </TableRow>
                          </TableBody>
                        </Table>
                      </TableContainer>
                    </Box>
                  )}
                </DialogContent>
                <DialogActions sx={{ p: 3, borderTop: 1, borderColor: 'divider' }}>
                  <Button onClick={() => setViewDialogOpen(false)} variant="contained">Close</Button>
                </DialogActions>
              </Dialog>
      
              {/* ── Delete Dialog ─────────────────────────────────────────────── */}
              <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)} maxWidth="sm" fullWidth>
                <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: 1, borderColor: 'divider', pb: 2 }}>
                  <Typography variant="h6" component="span" fontWeight="bold" sx={{ display: 'block' }}>Delete Purchase Order</Typography>
                  <IconButton onClick={() => setDeleteDialogOpen(false)} size="small"><CloseIcon /></IconButton>
                </DialogTitle>
                <DialogContent sx={{ pt: 3 }}>
                  <Alert severity="warning" sx={{ mb: 2 }}>This action cannot be undone.</Alert>
                  <Typography>Are you sure you want to delete purchase order <strong>{selectedOrder?.orderNumber}</strong>?</Typography>
                </DialogContent>
                <DialogActions sx={{ p: 3, borderTop: 1, borderColor: 'divider' }}>
                  <Button onClick={() => setDeleteDialogOpen(false)} variant="outlined">Cancel</Button>
                  <Button onClick={handleDeleteOrder} color="error" variant="contained">Delete</Button>
                </DialogActions>
              </Dialog>
    </>
  )
}

export default PurchaseOrderDialogs
