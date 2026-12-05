'use client'
import {
  Box,
  Typography,
  TextField,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material'
import { formatCurrency } from '../financialVoucherHelpers.mjs'

const VoucherActionDialog = ({
  actionDialog,
  setActionDialog,
  onClose,
  onConfirm,
}) => {
  return (
    <Dialog
      open={actionDialog.open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
    >
      <DialogTitle>
        {actionDialog.action === 'approve' && 'Approve Voucher'}
        {actionDialog.action === 'reject' && 'Reject Voucher'}
        {actionDialog.action === 'delete' && 'Delete Voucher'}
      </DialogTitle>
      <DialogContent>
        <Typography variant="body1" sx={{ mb: 2 }}>
          {actionDialog.action === 'approve' && 'Are you sure you want to approve this voucher?'}
          {actionDialog.action === 'reject' && 'Are you sure you want to reject this voucher?'}
          {actionDialog.action === 'delete' && 'Are you sure you want to delete this voucher? This action cannot be undone.'}
        </Typography>
        {actionDialog.voucher && (
          <Box sx={{ mb: 2, p: 2, bgcolor: 'grey.50', borderRadius: 1 }}>
            <Typography variant="body2">
              <strong>Voucher:</strong> {actionDialog.voucher.voucherNo}
            </Typography>
            <Typography variant="body2">
              <strong>Amount:</strong> {formatCurrency(actionDialog.voucher.amount)}
            </Typography>
            <Typography variant="body2">
              <strong>Type:</strong> {actionDialog.voucher.type}
            </Typography>
          </Box>
        )}
        {actionDialog.action === 'reject' && (
          <TextField
            fullWidth
            label="Rejection Reason *"
            multiline
            rows={2}
            value={actionDialog.rejectionReason}
            onChange={(e) => setActionDialog(prev => ({ ...prev, rejectionReason: e.target.value }))}
            sx={{ mt: 2 }}
            required
            error={!actionDialog.rejectionReason}
            helperText={!actionDialog.rejectionReason ? 'Rejection reason is required' : ''}
          />
        )}
        {(actionDialog.action === 'reject' || actionDialog.action === 'delete') && (
          <TextField
            fullWidth
            label="Additional Notes"
            multiline
            rows={3}
            value={actionDialog.notes}
            onChange={(e) => setActionDialog(prev => ({ ...prev, notes: e.target.value }))}
            sx={{ mt: 2 }}
          />
        )}
        {actionDialog.action === 'approve' && (
          <TextField
            fullWidth
            label="Approval Notes"
            multiline
            rows={3}
            value={actionDialog.notes}
            onChange={(e) => setActionDialog(prev => ({ ...prev, notes: e.target.value }))}
            sx={{ mt: 2 }}
          />
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>
          Cancel
        </Button>
        <Button
          onClick={onConfirm}
          variant="contained"
          color={actionDialog.action === 'delete' ? 'error' : actionDialog.action === 'reject' ? 'warning' : 'success'}
          disabled={actionDialog.action === 'reject' && !actionDialog.rejectionReason}
        >
          {actionDialog.action === 'approve' && 'Approve'}
          {actionDialog.action === 'reject' && 'Reject'}
          {actionDialog.action === 'delete' && 'Delete'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default VoucherActionDialog
