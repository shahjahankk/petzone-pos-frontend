'use client'
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  FormControl,
  Grid,
  IconButton,
  InputAdornment,
  InputLabel,
  MenuItem,
  Select,
  TextField,
  Typography
} from '@mui/material'
import {
  Clear as ClearIcon,
  FilterList as FilterIcon,
  Search as SearchIcon
} from '@mui/icons-material'
import AppDateField from '../../../../components/date/AppDateField'
import { setFilters, clearFilters } from '../../../store/slices/purchaseOrdersSlice'

const PurchaseOrderFilters = ({ filters, suppliers, statusConfig, dispatch, handleSearchChange }) => {
  return (
  
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <FilterIcon sx={{ mr: 1, color: 'primary.main' }} />
                <Typography variant="h6">Filters</Typography>
                {Object.values(filters).some(v => v) && (
                  <Chip label="Clear All" size="small" onDelete={() => dispatch(clearFilters())} sx={{ ml: 2 }} />
                )}
              </Box>
              <Grid container spacing={2}>
                <Grid item xs={12} md={3}>
                  <TextField fullWidth size="small" label="Search Orders" placeholder="Order # or supplier..."
                    value={filters.search}
                       onChange={handleSearchChange}
                    InputProps={{
                      startAdornment: <InputAdornment position="start"><SearchIcon fontSize="small" /></InputAdornment>,
                      endAdornment: filters.search && (
                        <InputAdornment position="end">
                          <IconButton size="small" onClick={() => dispatch(setFilters({ search: '' }))}><ClearIcon fontSize="small" /></IconButton>
                        </InputAdornment>
                      )
                    }} />
                </Grid>
                <Grid item xs={12} md={3}>
                  <FormControl fullWidth size="small">
                    <InputLabel>Status</InputLabel>
                    <Select value={filters.status} label="Status"
                      onChange={(e) => dispatch(setFilters({ status: e.target.value, page: 1 }))}
                      renderValue={(v) => v ? (statusConfig[v]?.label || v) : 'All Status'}>
                      <MenuItem value="">All Status</MenuItem>
                      {Object.keys(statusConfig).map(s => (
                        <MenuItem key={s} value={s}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>{statusConfig[s].icon}{statusConfig[s].label}</Box>
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} md={3}>
                  <FormControl fullWidth size="small">
                    <InputLabel>Supplier</InputLabel>
                    <Select value={filters.supplierId} label="Supplier"
                      onChange={(e) => dispatch(setFilters({ supplierId: e.target.value ? Number(e.target.value) : '', page: 1 }))}
                      renderValue={(v) => { if (!v) return 'All Suppliers'; const s = suppliers.find(s => s.id === v || s.id === Number(v)); return s ? s.name : 'All Suppliers' }}
                      MenuProps={{ PaperProps: { sx: { maxWidth: 400 } } }}>
                      <MenuItem value="">All Suppliers</MenuItem>
                      {suppliers.map(s => <MenuItem key={s.id} value={s.id}><Typography noWrap sx={{ maxWidth: 300 }}>{s.name}</Typography></MenuItem>)}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} md={2}>
                  <AppDateField label="From Date"
                    value={filters.orderDateFrom}
                    onChange={(v) => dispatch(setFilters({ orderDateFrom: v, page: 1 }))} />
                </Grid>
                <Grid item xs={12} md={2}>
                  <AppDateField label="To Date"
                    value={filters.orderDateTo}
                    onChange={(v) => dispatch(setFilters({ orderDateTo: v, page: 1 }))} />
                </Grid>
                <Grid item xs={12} md={1}>
                  <Button fullWidth variant="outlined" onClick={() => dispatch(clearFilters())}
                    disabled={!Object.values(filters).some(v => v)} sx={{ height: '40px' }}>
                    Clear
                  </Button>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
  )
}

export default PurchaseOrderFilters
