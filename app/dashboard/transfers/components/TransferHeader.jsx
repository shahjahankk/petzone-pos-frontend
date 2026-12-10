'use client'
import { Box, Button, Typography } from '@mui/material'
import {
  Add as AddIcon,
  Refresh as RefreshIcon
} from '@mui/icons-material'
import PermissionCheck from '../../../../components/auth/PermissionCheck'

const TransferHeader = ({ isAdminMode, scopeInfo, onRefresh, onCreate }) => {
  return (
    <>
      {/* Admin Mode Indicator */}
      {isAdminMode && scopeInfo && (
        <Box sx={{
          bgcolor: 'warning.light',
          color: 'warning.contrastText',
          p: 1,
          textAlign: 'center',
          borderBottom: 1,
          borderColor: 'warning.main',
          mb: 2
        }}>
          <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
            🔧 ADMIN MODE: Operating as {scopeInfo.scopeType === 'BRANCH' ? 'Cashier' : 'Warehouse Keeper'} for {scopeInfo.scopeName}
          </Typography>
        </Box>
      )}

      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" component="h1">
          Transfer Management
        </Typography>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={onRefresh}
          >
            Refresh
          </Button>
          <PermissionCheck
            roles={['ADMIN', 'CASHIER', 'WAREHOUSE_KEEPER']}
            fallback={<Button variant="contained" disabled>New Transfer</Button>}
          >
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={onCreate}
            >
              New Transfer
            </Button>
          </PermissionCheck>
        </Box>
      </Box>
    </>
  )
}

export default TransferHeader
