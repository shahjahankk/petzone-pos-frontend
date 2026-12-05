import {
  Box,
  Chip,
  IconButton,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
} from '@mui/material'
import {
  Business as BusinessIcon,
  Delete as DeleteIcon,
  Edit as EditIcon,
  Store as StoreIcon,
} from '@mui/icons-material'
import { formatDisplayDate } from '../../../../utils/displayDates'

const InventoryTable = ({
  displayInventory,
  canEditInventory,
  user,
  getScopeDisplayName,
  handleEdit,
  handleDeleteClick,
}) => (
  <TableContainer component={Paper} sx={{ maxHeight: 'calc(100vh - 320px)' }}>
    <Table stickyHeader size="small" sx={{ '& .MuiTableCell-root': { fontSize: '0.8rem', py: 0.5 } }}>
      <TableHead>
        <TableRow sx={{
          '& .MuiTableCell-head': {
            backgroundColor: '#f3f4f6',
            color: '#374151',
            fontWeight: 700,
            fontSize: '0.78rem',
            borderBottom: '2px solid #d1d5db',
            whiteSpace: 'nowrap',
          }
        }}>
          <TableCell>Name</TableCell>
          <TableCell>Category</TableCell>
          <TableCell>Unit</TableCell>
          <TableCell align="right">Cost Price</TableCell>
          <TableCell align="right">Selling Price</TableCell>
          <TableCell align="right">Current Stock</TableCell>
          <TableCell align="right">
            <Tooltip title="Net sold = Gross sold - Returned">
              <span>Net Sold</span>
            </Tooltip>
          </TableCell>
          <TableCell align="right">
            <Tooltip title="Transfer Out = stock sent from this location">
              <span>Transfer</span>
            </Tooltip>
          </TableCell>
          <TableCell align="right">Returned</TableCell>
          <TableCell align="right">Purchased</TableCell>
          <TableCell align="right">Min Stock</TableCell>
          <TableCell align="right">Max Stock</TableCell>
          <TableCell>Scope</TableCell>
          <TableCell>Supplier</TableCell>
          <TableCell>Purchase Date</TableCell>
          <TableCell align="right">Purchase Price</TableCell>
          <TableCell>Actions</TableCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {displayInventory.map((item) => (
          <TableRow key={item.id}>
            <TableCell>{item.name}</TableCell>
            <TableCell>
              <Chip label={item.category} size="small" />
            </TableCell>
            <TableCell>{item.unit}</TableCell>
            <TableCell align="right">{parseFloat(item.costPrice || 0).toFixed(2)}</TableCell>
            <TableCell align="right">{parseFloat(item.sellingPrice || 0).toFixed(2)}</TableCell>
            <TableCell align="right">
              <Chip
                label={item.currentStock || 0}
                size="small"
                color={
                  item.currentStock < 0 ? 'error' :
                  item.currentStock === 0 ? 'error' :
                  item.currentStock <= item.minStockLevel ? 'warning' : 'success'
                }
                variant="outlined"
              />
            </TableCell>
            <TableCell align="right">
              <Tooltip title={`Gross: ${Number(item.totalSold || 0).toLocaleString()} | Restocked: ${Number(item.totalRestocked || 0).toLocaleString()} | Returned: ${Number(item.totalReturned || 0).toLocaleString()}`}>
                <Chip
                  label={Number(item.netSold ?? item.totalSold ?? 0).toLocaleString()}
                  size="small"
                  color="primary"
                  variant="outlined"
                />
              </Tooltip>
            </TableCell>
            <TableCell align="right">
              <Tooltip title={`In: ${Number(item.totalTransferIn ?? item.ledgerSummary?.transferIn ?? 0).toLocaleString()} | Out: ${Number(item.totalTransferOut ?? item.ledgerSummary?.transferOut ?? 0).toLocaleString()} | Net: ${Number(item.netTransfer ?? 0).toLocaleString()}`}>
                <Chip
                  label={Number(item.totalTransferOut ?? item.ledgerSummary?.transferOut ?? 0).toLocaleString()}
                  size="small"
                  color="secondary"
                  variant="outlined"
                />
              </Tooltip>
            </TableCell>
            <TableCell align="right">
              <Chip
                label={item.totalReturned || 0}
                size="small"
                color="warning"
                variant="outlined"
              />
            </TableCell>
            <TableCell align="right">
              <Chip
                label={item.totalPurchased || 0}
                size="small"
                color="success"
                variant="outlined"
              />
            </TableCell>
            <TableCell align="right">{item.minStockLevel}</TableCell>
            <TableCell align="right">{item.maxStockLevel}</TableCell>
            <TableCell>
              <Chip
                icon={item.scopeType === 'BRANCH' ? <StoreIcon /> : <BusinessIcon />}
                label={getScopeDisplayName(item)}
                size="small"
                color={item.scopeType === 'BRANCH' ? 'primary' : 'secondary'}
                variant="filled"
                sx={{
                  fontWeight: 'bold',
                  maxWidth: '200px',
                  '& .MuiChip-label': {
                    overflow: 'hidden',
                    textOverflow: 'ellipsis'
                  }
                }}
              />
            </TableCell>
            <TableCell>
              {item.supplierName ? (
                <Chip
                  label={item.supplierName}
                  size="small"
                  color="info"
                  variant="outlined"
                />
              ) : (
                <Typography variant="body2" color="text.secondary">-</Typography>
              )}
            </TableCell>
            <TableCell>
              {item.purchaseDate ? (
                <Typography variant="body2">
                  {formatDisplayDate(item.purchaseDate)}
                </Typography>
              ) : (
                <Typography variant="body2" color="text.secondary">-</Typography>
              )}
            </TableCell>
            <TableCell align="right">
              {item.purchasePrice ? (
                <Typography variant="body2" fontWeight="medium">
                  {parseFloat(item.purchasePrice).toFixed(2)}
                </Typography>
              ) : (
                <Typography variant="body2" color="text.secondary">-</Typography>
              )}
            </TableCell>
            <TableCell>
              <Box sx={{ display: 'flex', gap: 0.5 }}>
                {canEditInventory && (
                  <Tooltip title="Edit">
                    <IconButton
                      size="small"
                      onClick={() => handleEdit(item)}
                      color="primary"
                    >
                      <EditIcon />
                    </IconButton>
                  </Tooltip>
                )}
                {user?.role === 'ADMIN' && (
                  <Tooltip title="Delete">
                    <IconButton
                      size="small"
                      onClick={() => handleDeleteClick(item)}
                      color="error"
                    >
                      <DeleteIcon />
                    </IconButton>
                  </Tooltip>
                )}
              </Box>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  </TableContainer>
)

export default InventoryTable
