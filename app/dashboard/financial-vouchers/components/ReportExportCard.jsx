'use client'
import {
  Box,
  Card,
  CardContent,
  Typography,
  Alert,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Button,
  TextField,
  CircularProgress,
  Autocomplete,
  Menu,
} from '@mui/material'
import { GetApp, Refresh } from '@mui/icons-material'
import AppDatePicker from '../../../../components/date/AppDatePicker'

const ReportExportCard = ({
  exportError,
  onDismissExportError,
  reportFilters,
  setReportFilters,
  branches,
  warehouses,
  loadingBranches,
  loadingWarehouses,
  isExporting,
  exportAnchorEl,
  onExportClick,
  onExportClose,
  onExport,
}) => {
  return (
    <>
      {exportError && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={onDismissExportError}>
          {exportError}
        </Alert>
      )}
      <Box sx={{ mb: 3 }}>
        <Card>
          <CardContent>
            <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
              Reports & Downloads
            </Typography>
            <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center' }}>
              {/* Report Filters */}
              <FormControl size="small" sx={{ minWidth: 120 }}>
                <InputLabel>Report Type</InputLabel>
                <Select
                  value={reportFilters.type}
                  onChange={(e) => setReportFilters(prev => ({ ...prev, type: e.target.value }))}
                  label="Report Type"
                >
                  <MenuItem value="all">All Vouchers</MenuItem>
                  <MenuItem value="daily">Daily Report</MenuItem>
                  <MenuItem value="monthly">Monthly Report</MenuItem>
                  <MenuItem value="branch">Branch Wise</MenuItem>
                  <MenuItem value="warehouse">Warehouse Wise</MenuItem>
                </Select>
              </FormControl>

              {/* Date Filter for Daily/Monthly */}
              {(reportFilters.type === 'daily' || reportFilters.type === 'monthly') && (
                <>
                  {reportFilters.type === 'daily' && (
                    <AppDatePicker
                      label="Select Date"
                      value={reportFilters.date}
                      onChange={(newValue) => setReportFilters(prev => ({ ...prev, date: newValue }))}
                      renderInput={(params) => <TextField {...params} size="small" sx={{ width: 150 }} />}
                    />
                  )}
                  {reportFilters.type === 'monthly' && (
                    <>
                      <FormControl size="small" sx={{ minWidth: 100 }}>
                        <InputLabel>Month</InputLabel>
                        <Select
                          value={reportFilters.month || ''}
                          onChange={(e) => setReportFilters(prev => ({ ...prev, month: e.target.value }))}
                          label="Month"
                        >
                          {Array.from({ length: 12 }, (_, i) => (
                            <MenuItem key={i + 1} value={i + 1}>
                              {new Date(2000, i).toLocaleString('default', { month: 'long' })}
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                      <FormControl size="small" sx={{ minWidth: 100 }}>
                        <InputLabel>Year</InputLabel>
                        <Select
                          value={reportFilters.year || ''}
                          onChange={(e) => setReportFilters(prev => ({ ...prev, year: e.target.value }))}
                          label="Year"
                        >
                          {Array.from({ length: 5 }, (_, i) => {
                            const year = new Date().getFullYear() - i;
                            return <MenuItem key={year} value={year}>{year}</MenuItem>;
                          })}
                        </Select>
                      </FormControl>
                    </>
                  )}
                </>
              )}

              {/* Scope Filter for Branch/Warehouse */}
              {(reportFilters.type === 'branch' || reportFilters.type === 'warehouse') && (
                <>
                  <FormControl size="small" sx={{ minWidth: 120 }}>
                    <InputLabel>Scope Type</InputLabel>
                    <Select
                      value={reportFilters.scopeType}
                      onChange={(e) => setReportFilters(prev => ({
                        ...prev,
                        scopeType: e.target.value,
                        scopeId: 'all'
                      }))}
                      label="Scope Type"
                    >
                      <MenuItem value="all">All Scopes</MenuItem>
                      <MenuItem value="BRANCH">Branch</MenuItem>
                      <MenuItem value="WAREHOUSE">Warehouse</MenuItem>
                    </Select>
                  </FormControl>
                  {reportFilters.scopeType !== 'all' && (
                    <Autocomplete
                      size="small"
                      sx={{ minWidth: 200 }}
                      options={reportFilters.scopeType === 'BRANCH' ? branches : warehouses}
                      getOptionLabel={(option) => option.name || option.id?.toString() || 'Unknown'}
                      value={reportFilters.scopeType === 'BRANCH'
                        ? branches.find(branch => branch.id.toString() === reportFilters.scopeId) || null
                        : warehouses.find(warehouse => warehouse.id.toString() === reportFilters.scopeId) || null
                      }
                      onChange={(event, newValue) => {
                        setReportFilters(prev => ({
                          ...prev,
                          scopeId: newValue ? newValue.id.toString() : 'all'
                        }))
                      }}
                      loading={reportFilters.scopeType === 'BRANCH' ? loadingBranches : loadingWarehouses}
                      filterOptions={(options, { inputValue }) => {
                        return options.filter(option =>
                          option.name?.toLowerCase().includes(inputValue.toLowerCase()) ||
                          option.id?.toString().includes(inputValue)
                        )
                      }}
                      noOptionsText="No branches found"
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          label={`${reportFilters.scopeType} ID`}
                          placeholder={`Search ${reportFilters.scopeType.toLowerCase()}`}
                          InputProps={{
                            ...params.InputProps,
                            endAdornment: (
                              <>
                                {reportFilters.scopeType === 'BRANCH' ? loadingBranches : loadingWarehouses ? (
                                  <CircularProgress color="inherit" size={20} />
                                ) : null}
                                {params.InputProps.endAdornment}
                              </>
                            ),
                          }}
                        />
                      )}
                    />
                  )}
                </>
              )}

              {/* Export Dropdown */}
              <Button
                variant="outlined"
                startIcon={<GetApp />}
                onClick={onExportClick}
                disabled={isExporting}
                sx={{ borderRadius: 2 }}
              >
                {isExporting ? 'Exporting...' : 'Export'}
              </Button>

              {/* Refresh Button */}
              <Button
                variant="outlined"
                startIcon={<Refresh />}
                onClick={() => window.location.reload()}
                sx={{ borderRadius: 2 }}
              >
                Refresh
              </Button>
            </Box>
          </CardContent>
        </Card>
      </Box>

      {/* Export Dropdown Menu */}
      <Menu
        anchorEl={exportAnchorEl}
        open={Boolean(exportAnchorEl)}
        onClose={onExportClose}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'left',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'left',
        }}
      >
        <MenuItem onClick={() => onExport('csv')}>
          <GetApp sx={{ mr: 1 }} />
          Export as CSV
        </MenuItem>
        <MenuItem onClick={() => onExport('excel')}>
          <GetApp sx={{ mr: 1 }} />
          Export as Excel
        </MenuItem>
        <MenuItem onClick={() => onExport('pdf')}>
          <GetApp sx={{ mr: 1 }} />
          Export as PDF
        </MenuItem>
      </Menu>
    </>
  )
}

export default ReportExportCard
