'use client'
import {
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TextField,
  Typography,
  Button,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Autocomplete,
} from '@mui/material'

const VoucherFormDialog = ({
  formDialog,
  formData,
  setFormData,
  formErrors,
  onClose,
  onCancel,
  onSubmit,
  isSubmitting,
  activeVoucherTypeCategories,
  categoriesLoading,
  categoriesError,
  user,
  branches,
  warehouses,
  loadingBranches,
  loadingWarehouses,
}) => {
  return (
    <Dialog
      open={formDialog.open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
    >
      <DialogTitle>
        {formDialog.mode === 'create' ? 'Create Financial Voucher' : 'Edit Financial Voucher'}
      </DialogTitle>
      <DialogContent>
        <Grid container spacing={2} sx={{ mt: 0 }}>
          <Grid item xs={12} sm={6} md={4}>
            <FormControl fullWidth required size="small" error={!!formErrors.type} sx={{ minWidth: 240 }}>
              <InputLabel>Type</InputLabel>
              <Select
                value={formData.type}
                onChange={(e) => setFormData(prev => ({
                  ...prev,
                  type: e.target.value,
                  categoryId: '',
                  category: ''
                }))}
                label="Type"
              >
                <MenuItem value="INCOME">Income — money in</MenuItem>
                <MenuItem value="EXPENSE">Expense — money out (costs)</MenuItem>
                <MenuItem value="TRANSFER">Transfer — move between accounts</MenuItem>
              </Select>
              {formErrors.type && (
                <Typography variant="caption" color="error" sx={{ mt: 0.5, ml: 2 }}>
                  {formErrors.type}
                </Typography>
              )}
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={6} md={4}>
            <FormControl fullWidth required size="small" error={!!formErrors.category} sx={{ minWidth: 240 }}>
              <InputLabel>Category</InputLabel>
              <Select
                value={formData.categoryId}
                onChange={(e) => {
                  const c = activeVoucherTypeCategories.find(x => String(x.id) === String(e.target.value))
                  setFormData(prev => ({ ...prev, categoryId: e.target.value, category: c?.name || '' }))
                }}
                label="Category"
              >
                {activeVoucherTypeCategories.map(c => <MenuItem key={c.id} value={String(c.id)}>{c.name}</MenuItem>)}
              </Select>
              {formErrors.category && <Typography variant="caption" color="error" sx={{ mt: 0.5, ml: 2 }}>{formErrors.category}</Typography>}
              {categoriesLoading && <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, ml: 2 }}>Loading categories...</Typography>}
              {categoriesError && <Typography variant="caption" color="error" sx={{ mt: 0.5, ml: 2 }}>{categoriesError}</Typography>}
              {!categoriesLoading && !categoriesError && formData.type && activeVoucherTypeCategories.length === 0 && <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, ml: 2 }}>No active categories for this type. Admin can add one.</Typography>}
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={6} md={4}>
            <FormControl fullWidth required size="small" sx={{ minWidth: 240 }}>
              <InputLabel>Payment Method</InputLabel>
              <Select
                value={formData.paymentMethod}
                onChange={(e) => setFormData(prev => ({
                  ...prev,
                  paymentMethod: e.target.value
                }))}
                label="Payment Method"
              >
                <MenuItem value="CASH">Cash</MenuItem>
                <MenuItem value="BANK">Bank</MenuItem>
                <MenuItem value="MOBILE">Mobile</MenuItem>
                <MenuItem value="CARD">Card</MenuItem>
                <MenuItem value="CHEQUE">Cheque</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={6} md={4}>
            <TextField
              fullWidth
              required
              label="Amount"
              type="number"
              value={formData.amount}
              onChange={(e) => setFormData(prev => ({ ...prev, amount: e.target.value }))}
              inputProps={{ min: 0.01, step: 0.01 }}
              error={!!formErrors.amount}
              helperText={formErrors.amount}
            />
          </Grid>
          {user.role === 'ADMIN' && !user.isSimulated && <Grid item xs={12} sm={6}>
            <FormControl fullWidth required error={!!formErrors.scopeType}>
              <InputLabel>Scope Type</InputLabel>
              <Select
                value={formData.scopeType}
                onChange={(e) => {
                  setFormData(prev => ({
                    ...prev,
                    scopeType: e.target.value,
                    scopeId: ''
                  }))
                }}
                label="Scope Type"
                disabled={user.role === 'CASHIER' || user.role === 'WAREHOUSE_KEEPER' || user.isSimulated}
              >
                <MenuItem value="BRANCH">Branch</MenuItem>
                <MenuItem value="WAREHOUSE">Warehouse</MenuItem>
              </Select>
              {formErrors.scopeType && (
                <Typography variant="caption" color="error" sx={{ mt: 0.5, ml: 2 }}>
                  {formErrors.scopeType}
                </Typography>
              )}
              {(user.role === 'CASHIER' || user.role === 'WAREHOUSE_KEEPER' || user.isSimulated) && (
                <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, ml: 2 }}>
                  Auto-filled based on your role
                </Typography>
              )}
            </FormControl>
          </Grid>}
          {user.role === 'ADMIN' && !user.isSimulated && <Grid item xs={12} sm={6}>
            {
              <Autocomplete
                fullWidth
                options={formData.scopeType === 'BRANCH' ? branches : warehouses}
                getOptionLabel={(option) => option.name || option.id?.toString() || 'Unknown'}
                value={formData.scopeType === 'BRANCH'
                  ? branches.find(branch => branch.id.toString() === formData.scopeId) || null
                  : warehouses.find(warehouse => warehouse.id.toString() === formData.scopeId) || null
                }
                onChange={(event, newValue) => {
                  setFormData(prev => ({
                    ...prev,
                    scopeId: newValue ? newValue.id.toString() : ''
                  }))
                }}
                loading={formData.scopeType === 'BRANCH' ? loadingBranches : loadingWarehouses}
                disabled={!formData.scopeType}
                filterOptions={(options, { inputValue }) => {
                  return options.filter(option =>
                    option.name?.toLowerCase().includes(inputValue.toLowerCase()) ||
                    option.id?.toString().includes(inputValue)
                  )
                }}
                noOptionsText={`No ${formData.scopeType?.toLowerCase() || 'items'} found`}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Scope ID"
                    required
                    error={!!formErrors.scopeId}
                    helperText={
                      formErrors.scopeId ||
                      (!formData.scopeType ? 'Please select scope type first' :
                       `Search and select ${formData.scopeType.toLowerCase()}`)
                    }
                    InputProps={{
                      ...params.InputProps,
                      endAdornment: (
                        <>
                          {formData.scopeType === 'BRANCH' ? loadingBranches : loadingWarehouses ? (
                            <CircularProgress color="inherit" size={20} />
                          ) : null}
                          {params.InputProps.endAdornment}
                        </>
                      ),
                    }}
                  />
                )}
              />
            }
          </Grid>}
          <Grid item xs={12} sm={6} md={4}>
            <TextField
              fullWidth
              label="Reference"
              value={formData.reference}
              onChange={(e) => setFormData(prev => ({ ...prev, reference: e.target.value }))}
              placeholder="Invoice number, receipt reference, etc."
            />
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions>
        <Button
          onClick={onCancel}
          disabled={isSubmitting}
        >
          Cancel
        </Button>
        <Button
          onClick={onSubmit}
          variant="contained"
          disabled={isSubmitting}
          startIcon={isSubmitting ? <CircularProgress size={20} /> : null}
        >
          {isSubmitting ? 'Processing...' : (formDialog.mode === 'create' ? 'Create' : 'Update')}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default VoucherFormDialog
