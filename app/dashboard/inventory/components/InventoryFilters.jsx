import {
  Box,
  Chip,
  FormControl,
  Grid,
  IconButton,
  InputAdornment,
  InputLabel,
  MenuItem,
  Select,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material'
import {
  Clear as ClearIcon,
  FilterList as FilterIcon,
  Search as SearchIcon,
} from '@mui/icons-material'

const InventoryFilters = ({
  searchTerm,
  setSearchTerm,
  categoryFilter,
  setCategoryFilter,
  stockFilter,
  setStockFilter,
  scopeFilter,
  setScopeFilter,
  setPage,
  isAdminMode,
  user,
  selectedWarehouseId,
  setSelectedWarehouseId,
  selectedBranchId,
  setSelectedBranchId,
  warehousesList,
  branches,
  soldFilter,
  setSoldFilter,
  returnedFilter,
  setReturnedFilter,
  sortBy,
  setSortBy,
  sortOrder,
  setSortOrder,
  clearFilters,
  getFilterSummary,
  categories,
  displayInventory,
  page,
  rowsPerPage,
  totalItems,
}) => (
  <Box sx={{ mb: 1 }}>
    <Box sx={{ display: 'flex', alignItems: 'center', mb: 0.5 }}>
      <FilterIcon sx={{ mr: 1, fontSize: 18 }} />
      <Typography variant="subtitle2">Search & Filters</Typography>
    </Box>

    <Grid container spacing={1} sx={{ mb: 0.5 }} alignItems="center">
      <Grid item xs={12} md={3}>
        <TextField
          fullWidth
          size="small"
          label="Search Products"
          placeholder="Search by name, category..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon />
              </InputAdornment>
            ),
            endAdornment: searchTerm && (
              <InputAdornment position="end">
                <IconButton
                  size="small"
                  onClick={() => setSearchTerm('')}
                  edge="end"
                >
                  <ClearIcon />
                </IconButton>
              </InputAdornment>
            )
          }}
        />
      </Grid>

      <Grid item xs={12} md={1.5}>
        <FormControl fullWidth size="small">
          <InputLabel>Category</InputLabel>
          <Select
            value={categoryFilter}
            label="Category"
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            <MenuItem value="all">All Categories</MenuItem>
            {categories.map(category => (
              <MenuItem key={category} value={category}>
                {category}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Grid>

      <Grid item xs={12} md={1.5}>
        <FormControl fullWidth size="small">
          <InputLabel>Stock Status</InputLabel>
          <Select
            value={stockFilter}
            label="Stock Status"
            onChange={(e) => setStockFilter(e.target.value)}
          >
            <MenuItem value="all">All Stock</MenuItem>
            <MenuItem value="low">Low Stock</MenuItem>
            <MenuItem value="out">Out of Stock (≤0)</MenuItem>
            <MenuItem value="negative">Negative Stock (&lt;0)</MenuItem>
            <MenuItem value="high">Overstocked</MenuItem>
          </Select>
        </FormControl>
      </Grid>

      <Grid item xs={12} md={1.5}>
        <FormControl fullWidth size="small">
          <InputLabel>Scope</InputLabel>
          <Select
            value={scopeFilter}
            label="Scope"
            onChange={(e) => {
              setScopeFilter(e.target.value)
              setPage(1)
            }}
            disabled={isAdminMode || (user?.role === 'CASHIER') || (user?.role === 'WAREHOUSE_KEEPER')}
          >
            <MenuItem value="all">All Scopes</MenuItem>
            <MenuItem value="BRANCH">Branch</MenuItem>
            <MenuItem value="WAREHOUSE">Warehouse</MenuItem>
          </Select>
        </FormControl>
      </Grid>

      {user?.role === 'ADMIN' && scopeFilter === 'WAREHOUSE' && (
        <Grid item xs={12} md={2}>
          <FormControl fullWidth size="small">
            <InputLabel>Select Warehouse</InputLabel>
            <Select
              value={selectedWarehouseId || ''}
              label="Select Warehouse"
              onChange={(e) => {
                setSelectedWarehouseId(e.target.value)
                setPage(1)
              }}
            >
              <MenuItem value="">All Warehouses</MenuItem>
              {warehousesList.map(warehouse => (
                <MenuItem key={warehouse.id} value={warehouse.id}>
                  {warehouse.name} (ID: {warehouse.id})
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>
      )}

      {user?.role === 'ADMIN' && scopeFilter === 'BRANCH' && (
        <Grid item xs={12} md={2}>
          <FormControl fullWidth size="small">
            <InputLabel>Select Branch</InputLabel>
            <Select
              value={selectedBranchId || ''}
              label="Select Branch"
              onChange={(e) => {
                setSelectedBranchId(e.target.value)
                setPage(1)
              }}
            >
              <MenuItem value="">All Branches</MenuItem>
              {branches.map(branch => (
                <MenuItem key={branch.id} value={branch.id}>
                  {branch.name} (ID: {branch.id})
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>
      )}

      <Grid item xs={12} md={1.5}>
        <FormControl fullWidth size="small">
          <InputLabel>Sold Status</InputLabel>
          <Select
            value={soldFilter}
            label="Sold Status"
            onChange={(e) => setSoldFilter(e.target.value)}
          >
            <MenuItem value="all">All Items</MenuItem>
            <MenuItem value="sold">Has Sales</MenuItem>
            <MenuItem value="not_sold">No Sales</MenuItem>
          </Select>
        </FormControl>
      </Grid>

      <Grid item xs={12} md={1.5}>
        <FormControl fullWidth size="small">
          <InputLabel>Returned Status</InputLabel>
          <Select
            value={returnedFilter}
            label="Returned Status"
            onChange={(e) => setReturnedFilter(e.target.value)}
          >
            <MenuItem value="all">All Items</MenuItem>
            <MenuItem value="returned">Has Returns</MenuItem>
            <MenuItem value="not_returned">No Returns</MenuItem>
          </Select>
        </FormControl>
      </Grid>

      <Grid item xs={12} md={1}>
        <FormControl fullWidth size="small">
          <InputLabel>Sort By</InputLabel>
          <Select
            value={sortBy}
            label="Sort By"
            onChange={(e) => setSortBy(e.target.value)}
          >
            <MenuItem value="name">Name</MenuItem>
            <MenuItem value="category">Category</MenuItem>
            <MenuItem value="currentStock">Stock</MenuItem>
            <MenuItem value="totalSold">Sold</MenuItem>
            <MenuItem value="totalReturned">Returned</MenuItem>
            <MenuItem value="totalPurchased">Purchased</MenuItem>
            <MenuItem value="sellingPrice">Price</MenuItem>
            <MenuItem value="createdAt">Date Created</MenuItem>
          </Select>
        </FormControl>
      </Grid>

      <Grid item xs={12} md={1}>
        <Box sx={{ display: 'flex', gap: 0.5, justifyContent: 'center' }}>
          <Tooltip title="Clear all filters">
            <IconButton
              size="small"
              onClick={clearFilters}
              disabled={getFilterSummary().length === 0}
            >
              <ClearIcon />
            </IconButton>
          </Tooltip>

          <Tooltip title={sortOrder === 'asc' ? 'Sort Descending' : 'Sort Ascending'}>
            <IconButton
              size="small"
              onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
            >
              {sortOrder === 'asc' ? '↑' : '↓'}
            </IconButton>
          </Tooltip>
        </Box>
      </Grid>
    </Grid>

    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, flexWrap: 'wrap' }}>
      {getFilterSummary().length > 0 && (
        <>
          <Typography variant="body2" color="text.secondary">
            Active filters:
          </Typography>
          {getFilterSummary().map((filter, index) => (
            <Chip
              key={index}
              label={filter}
              size="small"
              color="primary"
              variant="outlined"
            />
          ))}
        </>
      )}
      {getFilterSummary().length === 0 && (
        <Typography variant="body2" color="text.secondary">
          No filters applied - showing all items
        </Typography>
      )}
    </Box>

    <Box sx={{ mt: 0.5, display: 'flex', alignItems: 'center', gap: 1 }}>
      <Typography variant="body2" color="text.secondary">
        Showing {displayInventory.length > 0 ? Math.min((page - 1) * rowsPerPage + 1, totalItems) : 0}-{Math.min((page - 1) * rowsPerPage + displayInventory.length, totalItems)} of {totalItems} items
      </Typography>
    </Box>
  </Box>
)

export default InventoryFilters
