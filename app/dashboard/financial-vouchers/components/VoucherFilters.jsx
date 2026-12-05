'use client'
import {
  Box,
  Card,
  CardContent,
  Grid,
  Typography,
  Button,
  Chip,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TextField,
  Autocomplete,
  CircularProgress,
  alpha,
  useTheme,
} from '@mui/material'
import { FilterList, Search } from '@mui/icons-material'
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider'
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns'
import AppDatePicker from '../../../../components/date/AppDatePicker'

const VoucherFilters = ({
  filters,
  onFilterChange,
  onClearFilters,
  onCategoryChange,
  filterCategories,
  branches,
  warehouses,
  loadingBranches,
  loadingWarehouses,
  user,
}) => {
  const theme = useTheme()

  return (
    <Card sx={{ mb: 3, borderRadius: 2 }}>
      <CardContent sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <FilterList sx={{ mr: 1, color: theme.palette.primary.main }} />
            <Typography variant="h6" sx={{ fontWeight: 600 }}>
              Filters
            </Typography>
          </Box>
          <Button
            variant="outlined"
            size="small"
            onClick={onClearFilters}
            sx={{
              borderRadius: 2,
              textTransform: 'none',
              fontWeight: 600,
              borderColor: theme.palette.primary.main,
              color: theme.palette.primary.main,
              '&:hover': {
                borderColor: theme.palette.primary.dark,
                backgroundColor: alpha(theme.palette.primary.main, 0.04)
              }
            }}
          >
            Clear All
          </Button>
        </Box>

        {/* Filter Chips Row */}
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 3 }}>
          {/* Type Filter */}
          <Box sx={{ display: 'flex', alignItems: 'center', mr: 2 }}>
            <Typography variant="body2" sx={{ mr: 1, fontWeight: 500, color: 'text.secondary' }}>
              Type:
            </Typography>
            <Box sx={{ display: 'flex', gap: 0.5 }}>
              {['INCOME', 'EXPENSE', 'TRANSFER'].map((type) => (
                <Chip
                  key={type}
                  label={type}
                  size="small"
                  variant={filters.type === type ? 'filled' : 'outlined'}
                  color={filters.type === type ? 'primary' : 'default'}
                  onClick={() => onFilterChange('type', filters.type === type ? '' : type)}
                  sx={{
                    cursor: 'pointer',
                    fontSize: '0.75rem',
                    height: '28px',
                    '&:hover': {
                      backgroundColor: alpha(theme.palette.primary.main, 0.1)
                    }
                  }}
                />
              ))}
            </Box>
          </Box>

          {/* Status Filter */}
          <Box sx={{ display: 'flex', alignItems: 'center', mr: 2 }}>
            <Typography variant="body2" sx={{ mr: 1, fontWeight: 500, color: 'text.secondary' }}>
              Status:
            </Typography>
            <Box sx={{ display: 'flex', gap: 0.5 }}>
              {[
                { value: 'PENDING', label: 'Pending', color: 'warning' },
                { value: 'APPROVED', label: 'Approved', color: 'success' },
                { value: 'REJECTED', label: 'Rejected', color: 'error' }
              ].map((status) => (
                <Chip
                  key={status.value}
                  label={status.label}
                  size="small"
                  variant={filters.status === status.value ? 'filled' : 'outlined'}
                  color={filters.status === status.value ? status.color : 'default'}
                  onClick={() => onFilterChange('status', filters.status === status.value ? '' : status.value)}
                  sx={{
                    cursor: 'pointer',
                    fontSize: '0.75rem',
                    height: '28px',
                    '&:hover': {
                      backgroundColor: alpha(theme.palette[status.color].main, 0.1)
                    }
                  }}
                />
              ))}
            </Box>
          </Box>

          {/* Payment Method Filter */}
          <Box sx={{ display: 'flex', alignItems: 'center', mr: 2 }}>
            <Typography variant="body2" sx={{ mr: 1, fontWeight: 500, color: 'text.secondary' }}>
              Payment:
            </Typography>
            <Box sx={{ display: 'flex', gap: 0.5 }}>
              {['CASH', 'BANK', 'CARD', 'MOBILE'].map((method) => (
                <Chip
                  key={method}
                  label={method}
                  size="small"
                  variant={filters.paymentMethod === method ? 'filled' : 'outlined'}
                  color={filters.paymentMethod === method ? 'secondary' : 'default'}
                  onClick={() => onFilterChange('paymentMethod', filters.paymentMethod === method ? '' : method)}
                  sx={{
                    cursor: 'pointer',
                    fontSize: '0.75rem',
                    height: '28px',
                    '&:hover': {
                      backgroundColor: alpha(theme.palette.secondary.main, 0.1)
                    }
                  }}
                />
              ))}
            </Box>
          </Box>
        </Box>

        {/* Search and Advanced Filters */}
        <Grid container spacing={2}>
          <Grid item xs={12} md={4}>
            <TextField
              fullWidth
              placeholder="Search vouchers, descriptions, references..."
              value={filters.search}
              onChange={(e) => onFilterChange('search', e.target.value)}
              InputProps={{
                startAdornment: <Search sx={{ mr: 1, color: 'text.secondary' }} />
              }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
                  backgroundColor: 'background.paper',
                  '&:hover': {
                    backgroundColor: alpha(theme.palette.primary.main, 0.02)
                  }
                }
              }}
            />
          </Grid>
          <Grid item xs={12} md={4}>
            <FormControl fullWidth sx={{ minWidth: 240 }}>
              <InputLabel>Category</InputLabel>
              <Select
                value={filters.categoryId}
                onChange={(e) => onCategoryChange(e.target.value)}
                label="Category"
                sx={{ borderRadius: 2 }}
              >
                <MenuItem value="">All Categories</MenuItem>
                {filterCategories.map(c => <MenuItem key={c.id} value={String(c.id)}>{c.name} ({c.type})</MenuItem>)}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={4}>
            <FormControl fullWidth sx={{ minWidth: 240 }}>
              <InputLabel>Scope Type</InputLabel>
              <Select
                value={filters.scopeType}
                onChange={(e) => onFilterChange('scopeType', e.target.value)}
                label="Scope Type"
                sx={{ borderRadius: 2 }}
              >
                <MenuItem value="">All Scopes</MenuItem>
                <MenuItem value="BRANCH">Branch</MenuItem>
                <MenuItem value="WAREHOUSE">Warehouse</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={4}>
            <LocalizationProvider dateAdapter={AdapterDateFns}>
              <AppDatePicker
                label="Date From"
                value={filters.dateFrom ? new Date(filters.dateFrom) : null}
                onChange={(newValue) => {
                  onFilterChange('dateFrom', newValue ? newValue.toISOString().split('T')[0] : '')
                }}
                slotProps={{
                  textField: {
                    fullWidth: true,
                    size: 'medium',
                    InputLabelProps: { shrink: true }
                  }
                }}
              />
            </LocalizationProvider>
          </Grid>
          <Grid item xs={12} md={4}>
            <LocalizationProvider dateAdapter={AdapterDateFns}>
              <AppDatePicker
                label="Date To"
                value={filters.dateTo ? new Date(filters.dateTo) : null}
                onChange={(newValue) => {
                  onFilterChange('dateTo', newValue ? newValue.toISOString().split('T')[0] : '')
                }}
                slotProps={{
                  textField: {
                    fullWidth: true,
                    size: 'medium',
                    InputLabelProps: { shrink: true }
                  }
                }}
              />
            </LocalizationProvider>
          </Grid>
          {user.role === 'ADMIN' && (
            <Grid item xs={12} md={4}>
              <Autocomplete
                fullWidth
                disabled={!filters.scopeType}
                options={filters.scopeType === 'BRANCH' ? branches : warehouses}
                getOptionLabel={(option) => option.name || option.id?.toString() || 'Unknown'}
                value={
                  filters.scopeType === 'BRANCH'
                    ? branches.find(b => b.id?.toString() === filters.scopeId) || null
                    : warehouses.find(w => w.id?.toString() === filters.scopeId) || null
                }
                onChange={(event, newValue) => {
                  onFilterChange('scopeId', newValue ? newValue.id?.toString() : '')
                }}
                loading={filters.scopeType === 'BRANCH' ? loadingBranches : loadingWarehouses}
                filterOptions={(options, { inputValue }) =>
                  options.filter(option =>
                    option.name?.toLowerCase().includes(inputValue.toLowerCase()) ||
                    option.id?.toString().includes(inputValue)
                  )
                }
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label={filters.scopeType ? `${filters.scopeType} (specific)` : 'Select scope type first'}
                    placeholder={
                      filters.scopeType
                        ? `Search ${filters.scopeType.toLowerCase()}s`
                        : 'Choose scope type'
                    }
                    InputProps={{
                      ...params.InputProps,
                      endAdornment: (
                        <>
                          { (filters.scopeType === 'BRANCH' ? loadingBranches : loadingWarehouses) ? <CircularProgress color="inherit" size={16} /> : null }
                          {params.InputProps.endAdornment}
                        </>
                      )
                    }}
                  />
                )}
              />
            </Grid>
          )}
        </Grid>

        {/* Active Filters Display */}
        {(filters.type || filters.category || filters.paymentMethod || filters.status || filters.scopeType || filters.search) && (
          <Box sx={{ mt: 2, p: 2, bgcolor: alpha(theme.palette.primary.main, 0.05), borderRadius: 2 }}>
            <Typography variant="body2" sx={{ mb: 1, fontWeight: 500, color: 'text.secondary' }}>
              Active Filters:
            </Typography>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
              {filters.type && (
                <Chip
                  label={`Type: ${filters.type}`}
                  size="small"
                  onDelete={() => onFilterChange('type', '')}
                  color="primary"
                  variant="filled"
                />
              )}
              {filters.category && (
                <Chip
                  label={`Category: ${filters.category}`}
                  size="small"
                  onDelete={() => onFilterChange('category', '')}
                  color="secondary"
                  variant="filled"
                />
              )}
              {filters.paymentMethod && (
                <Chip
                  label={`Payment: ${filters.paymentMethod}`}
                  size="small"
                  onDelete={() => onFilterChange('paymentMethod', '')}
                  color="info"
                  variant="filled"
                />
              )}
              {filters.status && (
                <Chip
                  label={`Status: ${filters.status}`}
                  size="small"
                  onDelete={() => onFilterChange('status', '')}
                  color={filters.status === 'APPROVED' ? 'success' : filters.status === 'REJECTED' ? 'error' : 'warning'}
                  variant="filled"
                />
              )}
              {filters.scopeType && (
                <Chip
                  label={`Scope: ${filters.scopeType}`}
                  size="small"
                  onDelete={() => onFilterChange('scopeType', '')}
                  color="default"
                  variant="filled"
                />
              )}
              {filters.search && (
                <Chip
                  label={`Search: "${filters.search}"`}
                  size="small"
                  onDelete={() => onFilterChange('search', '')}
                  color="default"
                  variant="filled"
                />
              )}
            </Box>
          </Box>
        )}
      </CardContent>
    </Card>
  )
}

export default VoucherFilters
