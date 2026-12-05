'use client'
import { Box, Typography, Button, Chip, alpha, useTheme } from '@mui/material'
import { Add, Refresh } from '@mui/icons-material'

const FinancialVouchersHeader = ({ user, onRefresh, onCreate }) => {
  const theme = useTheme()

  return (
    <Box
      sx={{
        mb: 3,
        p: 2.5,
        background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.05)} 0%, ${alpha(theme.palette.secondary.main, 0.05)} 100%)`,
        borderRadius: 3,
        border: `1px solid ${alpha(theme.palette.primary.main, 0.1)}`,
      }}
    >
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box>
          <Typography
            variant="h5"
            gutterBottom
            sx={{
              fontWeight: 700,
              background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
              backgroundClip: 'text',
              WebkitBackgroundClip: 'text',
              color: 'transparent',
            }}
          >
            Financial Vouchers
          </Typography>
          <Typography
            variant="subtitle1"
            sx={{
              opacity: 0.8,
              fontSize: '1rem'
            }}
          >
            Manage financial transactions, approvals, and accounting entries
          </Typography>
          {user.isSimulated && (
            <Chip
              label={`Acting as ${user.role} - ${user.scopeType} ${user.scopeId}`}
              color="info"
              size="small"
              sx={{ mt: 1 }}
            />
          )}
        </Box>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button
            variant="outlined"
            startIcon={<Refresh />}
            onClick={onRefresh}
            sx={{ borderRadius: 2 }}
          >
            Refresh
          </Button>
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={onCreate}
            sx={{ borderRadius: 2 }}
            disabled={user.role === 'CASHIER' && !user.branchId || user.role === 'WAREHOUSE_KEEPER' && !user.warehouseId}
          >
            Create Voucher
          </Button>
        </Box>
      </Box>
    </Box>
  )
}

export default FinancialVouchersHeader
