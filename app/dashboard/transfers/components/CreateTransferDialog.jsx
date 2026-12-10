'use client'
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControl,
  Grid,
  IconButton,
  InputLabel,
  MenuItem,
  Select,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography
} from '@mui/material'
import {
  Send as SendIcon,
  Add as AddIcon,
  Inventory as InventoryIcon,
  Cancel as RejectIcon
} from '@mui/icons-material'
import ProductSearchField from '../../../../components/common/ProductSearchField'

const CreateTransferDialog = ({
  createDialog,
  setCreateDialog,
  createError,
  currentUserRole,
  newTransfer,
  setNewTransfer,
  availableBranches,
  availableWarehouses,
  effectiveUser,
  currentBranchId,
  currentWarehouseId,
  loadAvailableItems,
  setAvailableItems,
  availableItems,
  itemsLoading,
  updateTransferSearch,
  selectTransferProduct,
  updateTransferItem,
  removeItemFromTransfer,
  addItemToTransfer,
  createLoading,
  handleCreateTransfer,
  transferSettings
}) => {
  return (
  
            <Dialog
              open={createDialog}
              onClose={() => setCreateDialog(false)}
              maxWidth="md"
              fullWidth
            >
              <DialogTitle>
                Create New Transfer
                {currentUserRole === 'CASHIER' && ' (Branch Transfer)'}
                {currentUserRole === 'WAREHOUSE_KEEPER' && ' (Warehouse Transfer)'}
                {currentUserRole === 'ADMIN' && ' (Admin Transfer)'}
              </DialogTitle>
              <DialogContent>
                <Box sx={{ mt: 2 }}>
                  {createError && (
                    <Alert severity="error" sx={{ mb: 2 }}>
                      {createError}
                    </Alert>
                  )}
  
                  {/* Admin Transfer Type Selection */}
                  {currentUserRole === 'ADMIN' && (
                    <Grid container spacing={2} sx={{ mb: 2 }}>
                      <Grid item xs={12}>
                        <FormControl fullWidth>
                          <InputLabel>Transfer Type</InputLabel>
                          <Select
                            value={newTransfer.transferType}
                            onChange={(e) => setNewTransfer(prev => ({ 
                              ...prev, 
                              transferType: e.target.value,
                              fromWarehouseId: '',
                              toWarehouseId: '',
                              fromBranchId: '',
                              toBranchId: ''
                            }))}
                            label="Transfer Type"
                          >
                            <MenuItem value="WAREHOUSE">Warehouse to Warehouse</MenuItem>
                            <MenuItem value="BRANCH">Branch to Branch</MenuItem>
                          </Select>
                        </FormControl>
                      </Grid>
                    </Grid>
                  )}
  
                  <Grid container spacing={2}>
                    {/* CASHIER: From Branch (Read-only) */}
                    {currentUserRole === 'CASHIER' && (
                      <>
                        <Grid item xs={12} sm={6}>
                          <TextField
                            fullWidth
                            label="From Branch"
                            value={effectiveUser.branchName || `Branch ${currentBranchId}`}
                            disabled
                            helperText="Your current branch"
                          />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                          <FormControl fullWidth>
                            <InputLabel>To Branch</InputLabel>
                            <Select
                              value={newTransfer.toBranchId}
                              onChange={(e) => setNewTransfer(prev => ({ ...prev, toBranchId: e.target.value }))}
                              label="To Branch"
                            >
                              <MenuItem value="">Select Destination Branch</MenuItem>
                              {availableBranches
                                .filter(branch => branch.id !== currentBranchId)
                                .map((branch) => (
                                  <MenuItem key={branch.id} value={branch.id}>
                                    {branch.name}
                                  </MenuItem>
                                ))}
                            </Select>
                          </FormControl>
                        </Grid>
                      </>
                    )}
  
                    {/* WAREHOUSE_KEEPER: From Warehouse (Read-only) */}
                    {currentUserRole === 'WAREHOUSE_KEEPER' && (
                      <>
                        <Grid item xs={12} sm={6}>
                          <TextField
                            fullWidth
                            label="From Warehouse"
                            value={effectiveUser.warehouseName || `Warehouse ${currentWarehouseId}`}
                            disabled
                            helperText="Your current warehouse"
                          />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                          <FormControl fullWidth>
                            <InputLabel>To Warehouse</InputLabel>
                            <Select
                              value={newTransfer.toWarehouseId}
                              onChange={(e) => setNewTransfer(prev => ({ ...prev, toWarehouseId: e.target.value }))}
                              label="To Warehouse"
                            >
                              <MenuItem value="">Select Destination Warehouse</MenuItem>
                              {availableWarehouses
                                .filter(warehouse => warehouse.id !== currentWarehouseId)
                                .map((warehouse) => (
                                  <MenuItem key={warehouse.id} value={warehouse.id}>
                                    {warehouse.name}
                                  </MenuItem>
                                ))}
                            </Select>
                          </FormControl>
                        </Grid>
                      </>
                    )}
  
                    {/* ADMIN: Warehouse Transfer */}
                    {currentUserRole === 'ADMIN' && newTransfer.transferType === 'WAREHOUSE' && (
                      <>
                        <Grid item xs={12} sm={6}>
                          <FormControl fullWidth>
                            <InputLabel>From Warehouse</InputLabel>
                            <Select
                              value={newTransfer.fromWarehouseId}
                              onChange={(e) => {
                                setNewTransfer(prev => ({
                                  ...prev,
                                  fromWarehouseId: e.target.value,
                                  items: []
                                }))
                                if (e.target.value) {
                                  loadAvailableItems('WAREHOUSE', e.target.value)
                                } else {
                                  setAvailableItems([])
                                }
                              }}
                              label="From Warehouse"
                            >
                              <MenuItem value="">Select Source Warehouse</MenuItem>
                              {availableWarehouses.map((warehouse) => (
                                <MenuItem key={warehouse.id} value={warehouse.id}>
                                  {warehouse.name}
                                </MenuItem>
                              ))}
                            </Select>
                          </FormControl>
                        </Grid>
                        <Grid item xs={12} sm={6}>
                          <FormControl fullWidth>
                            <InputLabel>To Warehouse</InputLabel>
                            <Select
                              value={newTransfer.toWarehouseId}
                              onChange={(e) => setNewTransfer(prev => ({ ...prev, toWarehouseId: e.target.value }))}
                              label="To Warehouse"
                            >
                              <MenuItem value="">Select Destination Warehouse</MenuItem>
                              {availableWarehouses
                                .filter(warehouse => warehouse.id !== newTransfer.fromWarehouseId)
                                .map((warehouse) => (
                                  <MenuItem key={warehouse.id} value={warehouse.id}>
                                    {warehouse.name}
                                  </MenuItem>
                                ))}
                            </Select>
                          </FormControl>
                        </Grid>
                      </>
                    )}
  
                    {/* ADMIN: Branch Transfer */}
                    {currentUserRole === 'ADMIN' && newTransfer.transferType === 'BRANCH' && (
                      <>
                        <Grid item xs={12} sm={6}>
                          <FormControl fullWidth>
                            <InputLabel>From Branch</InputLabel>
                            <Select
                              value={newTransfer.fromBranchId}
                              onChange={(e) => {
                                setNewTransfer(prev => ({
                                  ...prev,
                                  fromBranchId: e.target.value,
                                  items: []
                                }))
                                if (e.target.value) {
                                  loadAvailableItems('BRANCH', e.target.value)
                                } else {
                                  setAvailableItems([])
                                }
                              }}
                              label="From Branch"
                            >
                              <MenuItem value="">Select Source Branch</MenuItem>
                              {availableBranches.map((branch) => (
                                <MenuItem key={branch.id} value={branch.id}>
                                  {branch.name}
                                </MenuItem>
                              ))}
                            </Select>
                          </FormControl>
                        </Grid>
                        <Grid item xs={12} sm={6}>
                          <FormControl fullWidth>
                            <InputLabel>To Branch</InputLabel>
                            <Select
                              value={newTransfer.toBranchId}
                              onChange={(e) => setNewTransfer(prev => ({ ...prev, toBranchId: e.target.value }))}
                              label="To Branch"
                            >
                              <MenuItem value="">Select Destination Branch</MenuItem>
                              {availableBranches
                                .filter(branch => branch.id !== newTransfer.fromBranchId)
                                .map((branch) => (
                                  <MenuItem key={branch.id} value={branch.id}>
                                    {branch.name}
                                  </MenuItem>
                                ))}
                            </Select>
                          </FormControl>
                        </Grid>
                      </>
                    )}
  
                    {/* Transfer Items */}
                    <Grid item xs={12}>
                      <Typography variant="h6" sx={{ mt: 2, mb: 1 }}>
                        Transfer Items
                      </Typography>
                      
                      {newTransfer.items.map((item, index) => (
                        <Box key={index} sx={{ display: 'flex', gap: 2, mb: 2, alignItems: 'center' }}>
                          <ProductSearchField
                            items={availableItems}
                            value={item.search || ''}
                            onChange={(value) => updateTransferSearch(index, value)}
                            onSelect={(product) => selectTransferProduct(index, product)}
                            selectedId={item.inventoryItemId}
                            label="Product"
                            placeholder="Type product name, SKU, barcode, or category..."
                            loading={itemsLoading}
                            noResultsText={`No products found for "${item.search || ''}"`}
                            sx={{ flex: 1 }}
                          />
                          
                          <TextField
                            label="Quantity"
                            type="number"
                            value={item.quantity}
                            onChange={(e) => updateTransferItem(index, 'quantity', e.target.value)}
                            sx={{ width: 120 }}
                            inputProps={{ min: 0.01, step: 0.01 }}
                            helperText="Amount to transfer"
                          />
                          
                          <IconButton
                            onClick={() => removeItemFromTransfer(index)}
                            color="error"
                            title="Remove item"
                          >
                            <RejectIcon />
                          </IconButton>
                        </Box>
                      ))}
                      
                      <Button
                        variant="outlined"
                        startIcon={<AddIcon />}
                        onClick={addItemToTransfer}
                        sx={{ mb: 2 }}
                      >
                        Add Product
                      </Button>
                    </Grid>
  
                    {/* Notes */}
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        multiline
                        rows={3}
                        label="Notes"
                        value={newTransfer.notes}
                        onChange={(e) => setNewTransfer(prev => ({ ...prev, notes: e.target.value }))}
                        placeholder="Optional notes about this transfer..."
                      />
                    </Grid>
  
                    {/* Permission Status */}
                    <Grid item xs={12}>
                      <Alert 
                        severity={currentUserRole === 'CASHIER' && !transferSettings?.allowBranchTransfers ? 'warning' : 
                                currentUserRole === 'WAREHOUSE_KEEPER' && !transferSettings?.allowWarehouseTransfers ? 'warning' : 'info'}
                        sx={{ mt: 2 }}
                      >
                        {currentUserRole === 'CASHIER' && !transferSettings?.allowBranchTransfers && 
                          'Branch transfers are disabled for your branch. Contact admin to enable.'}
                        {currentUserRole === 'WAREHOUSE_KEEPER' && !transferSettings?.allowWarehouseTransfers && 
                          'Warehouse transfers are disabled for your warehouse. Contact admin to enable.'}
                        {currentUserRole === 'ADMIN' && 'Admin-created transfers are approved automatically and ready to complete'}
                        {currentUserRole === 'CASHIER' && transferSettings?.allowBranchTransfers && 
                          'Branch transfers are enabled for your branch'}
                        {currentUserRole === 'WAREHOUSE_KEEPER' && transferSettings?.allowWarehouseTransfers && 
                          'Warehouse transfers are enabled for your warehouse'}
                      </Alert>
                    </Grid>
                  </Grid>
                </Box>
              </DialogContent>
              <DialogActions>
                <Button onClick={() => setCreateDialog(false)}>
                  Cancel
                </Button>
                <Button
                  onClick={handleCreateTransfer}
                  variant="contained"
                  disabled={createLoading || 
                    (currentUserRole === 'CASHIER' && !transferSettings?.allowBranchTransfers) ||
                    (currentUserRole === 'WAREHOUSE_KEEPER' && !transferSettings?.allowWarehouseTransfers)}
                  startIcon={createLoading ? <CircularProgress size={20} /> : <SendIcon />}
                >
                  {createLoading ? 'Creating...' : 'Create Transfer'}
                </Button>
              </DialogActions>
            </Dialog>
  )
}

export default CreateTransferDialog
