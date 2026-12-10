'use client'
import {
  Box,
  Button,
  Chip,
  CircularProgress,
  DialogActions,
  DialogTitle,
  FormControl,
  Grid,
  IconButton,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  TextField,
  Typography,
  alpha
} from '@mui/material'
import {
  Add as AddIcon,
  CheckCircle as CheckIcon,
  Close as CloseIcon,
  DeleteSweep as DeleteSweepIcon
} from '@mui/icons-material'
import AppDatePicker from '../../../../components/date/AppDatePicker'

export function FormHeader({ title, onClose }) {
  return (
    <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: 1, borderColor: 'divider', pb: 2 }}>
      {/* component="span": DialogTitle is <h2>; nested <h5> is invalid HTML and breaks hydration */}
      <Typography variant="h5" component="span" fontWeight="bold" sx={{ display: 'block' }}>{title}</Typography>
      <IconButton onClick={onClose} size="small"><CloseIcon /></IconButton>
    </DialogTitle>
  )
}

export function TotalBar({ totalAmount }) {
  return (
    <Paper elevation={0} sx={{ p: 2, mt: 2, bgcolor: (t) => alpha(t.palette.primary.main, 0.08), borderRadius: 2, display: 'flex', justifyContent: 'flex-end', alignItems: 'center' }}>
      <Typography variant="h5" fontWeight="bold">
        Total Cost: <Box component="span" color="primary.main">{totalAmount.toFixed(2)}</Box>
      </Typography>
    </Paper>
  )
}

export function PaymentFields({ formData, totalAmount, onFieldChange }) {
  const paidAmount = Number(formData.paidAmount) || 0
  const balance = Math.max(0, totalAmount - paidAmount)
  return (
    <Paper elevation={0} sx={{ p: 2, mb: 3, bgcolor: (t) => alpha(t.palette.success.main, 0.04), borderRadius: 2 }}>
      <Typography variant="subtitle1" fontWeight="bold" gutterBottom>Supplier Payment</Typography>
      <Grid container spacing={2} alignItems="center">
        <Grid item xs={12} md={3}><FormControl fullWidth size="small"><InputLabel>Payment Category</InputLabel><Select value={formData.paymentMethod || 'CREDIT'} label="Payment Category" onChange={(e) => onFieldChange('paymentMethod', e.target.value)}><MenuItem value="CREDIT">Credit / Pay Later</MenuItem><MenuItem value="CASH">Cash</MenuItem><MenuItem value="CARD">Card</MenuItem><MenuItem value="BANK_TRANSFER">Bank Transfer</MenuItem><MenuItem value="CHEQUE">Cheque</MenuItem></Select></FormControl></Grid>
        <Grid item xs={12} md={3}><TextField fullWidth size="small" type="number" label="Paid Now" value={formData.paidAmount ?? 0} onChange={(e) => onFieldChange('paidAmount', Math.max(0, Number(e.target.value) || 0))} inputProps={{ min: 0, max: totalAmount, step: 0.01 }} /></Grid>
        <Grid item xs={12} md={3}><Typography variant="body2" color="text.secondary">Supplier Balance</Typography><Typography variant="h6" color={balance > 0 ? 'warning.main' : 'success.main'}>{balance.toFixed(2)}</Typography></Grid>
        <Grid item xs={12} md={3}><Typography variant="body2" color="text.secondary">Status</Typography><Chip size="small" color={balance <= 0 ? 'success' : paidAmount > 0 ? 'warning' : 'default'} label={balance <= 0 ? 'PAID' : paidAmount > 0 ? 'PARTIAL' : 'CREDIT'} /></Grid>
      </Grid>
    </Paper>
  )
}

export function ActionButtons({ onCancel, onSubmit, submitLabel, loadingLabel, isSubmitting, selectedRows, onDeleteSelected, onAddItem }) {
  return (
    <DialogActions sx={{ p: 3, borderTop: 1, borderColor: 'divider', justifyContent: 'space-between' }}>
      <Box sx={{ display: 'flex', gap: 1 }}>
        <Button variant="outlined" startIcon={<AddIcon />} onClick={onAddItem} size="large">Add Item</Button>
        <Button variant="outlined" color="error" startIcon={<DeleteSweepIcon />} size="large"
          disabled={selectedRows.length === 0} onClick={onDeleteSelected}>
          Delete Selected {selectedRows.length > 0 ? `(${selectedRows.length})` : ''}
        </Button>
      </Box>
      <Box sx={{ display: 'flex', gap: 1 }}>
        <Button onClick={onCancel} variant="outlined" size="large">Cancel</Button>
        <Button variant="contained" onClick={onSubmit} disabled={isSubmitting}
          startIcon={isSubmitting ? <CircularProgress size={20} /> : <CheckIcon />}
          size="large" sx={{ minWidth: 150 }}>
          {isSubmitting ? loadingLabel : submitLabel}
        </Button>
      </Box>
    </DialogActions>
  )
}

export function HeaderFields({ formData, formErrors, suppliers, isScopeTypeLocked, onFieldChange }) {
  const showScopeIdField = !isScopeTypeLocked
  return (
    <Paper elevation={0} sx={{ p: 2, mb: 3, bgcolor: (t) => alpha(t.palette.primary.main, 0.04), borderRadius: 2 }}>
      <Grid container spacing={2} alignItems="center">
        <Grid item xs={12} md={showScopeIdField ? 3 : 4}>
          <FormControl fullWidth error={!!formErrors.supplierId} sx={{ minWidth: 180 }}>
            <InputLabel>Supplier *</InputLabel>
            <Select value={formData.supplierId} label="Supplier *"
              onChange={(e) => onFieldChange('supplierId', e.target.value)} size="small"
              renderValue={(v) => { if (!v) return ''; const s = suppliers.find(s => s.id === v || s.id === Number(v)); return s ? s.name : '' }}>
              {suppliers.map(s => <MenuItem key={s.id} value={s.id}>{s.name}</MenuItem>)}
            </Select>
            {formErrors.supplierId && <Typography variant="caption" color="error">{formErrors.supplierId}</Typography>}
          </FormControl>
        </Grid>
        <Grid item xs={12} md={2}>
          <FormControl fullWidth error={!!formErrors.scopeType}>
            <InputLabel>Scope Type *</InputLabel>
            <Select value={formData.scopeType} label="Scope Type *"
              onChange={(e) => onFieldChange('scopeType', e.target.value)}
              disabled={isScopeTypeLocked} size="small"
              renderValue={(v) => v === 'BRANCH' ? 'Branch' : v === 'WAREHOUSE' ? 'Warehouse' : ''}>
              <MenuItem value="BRANCH">Branch</MenuItem>
              <MenuItem value="WAREHOUSE">Warehouse</MenuItem>
            </Select>
            {formErrors.scopeType && <Typography variant="caption" color="error">{formErrors.scopeType}</Typography>}
          </FormControl>
        </Grid>
        {showScopeIdField && (
          <Grid item xs={12} md={2}>
            <TextField fullWidth size="small" label="Scope ID *" type="number"
              value={formData.scopeId === '' || formData.scopeId == null ? '' : formData.scopeId}
              onChange={(e) => {
                const raw = e.target.value
                onFieldChange('scopeId', raw === '' ? '' : parseInt(raw, 10))
              }}
              error={!!formErrors.scopeId}
              helperText={formErrors.scopeId}
              inputProps={{ min: 1 }}
            />
          </Grid>
        )}
        <Grid item xs={12} md={2}>
          <AppDatePicker label="Order Date *"
            value={formData.orderDate ? new Date(formData.orderDate) : null}
            onChange={(v) => onFieldChange('orderDate', v ? v.toISOString().split('T')[0] : '')}
            slotProps={{ textField: { fullWidth: true, size: 'small', error: !!formErrors.orderDate, helperText: formErrors.orderDate } }} />
        </Grid>
        <Grid item xs={12} md={2}>
          <AppDatePicker label="Expected Delivery"
            value={formData.expectedDelivery ? new Date(formData.expectedDelivery) : null}
            onChange={(v) => onFieldChange('expectedDelivery', v ? v.toISOString().split('T')[0] : '')}
            slotProps={{ textField: { fullWidth: true, size: 'small' } }} />
        </Grid>
        <Grid item xs={12} md={showScopeIdField ? 3 : 2}>
          <TextField fullWidth size="small" label="Notes"
            value={formData.notes}
            onChange={(e) => onFieldChange('notes', e.target.value)} />
        </Grid>
      </Grid>
    </Paper>
  )
}
