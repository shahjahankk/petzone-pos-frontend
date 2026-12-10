'use client'
import AppDateField from '../../../../components/date/AppDateField'
import {
  FormControl,
  Grid,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Typography
} from '@mui/material'

const TransferFilters = ({ filters, handleFilterChange }) => {
  return (
  
            <Paper sx={{ p: 2, mb: 3 }}>
              <Typography variant="h6" gutterBottom>
                Filters
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6} md={3}>
                  <FormControl fullWidth size="small">
                    <InputLabel>Status</InputLabel>
                    <Select
                      value={filters.status}
                      label="Status"
                      onChange={(e) => handleFilterChange('status', e.target.value)}
                    >
                      <MenuItem value="all">All Status</MenuItem>
                      <MenuItem value="PENDING">Pending</MenuItem>
                      <MenuItem value="APPROVED">Approved</MenuItem>
                      <MenuItem value="IN_TRANSIT">In Transit</MenuItem>
                      <MenuItem value="COMPLETED">Completed</MenuItem>
                      <MenuItem value="REJECTED">Rejected</MenuItem>
                      <MenuItem value="CANCELLED">Cancelled</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <FormControl fullWidth size="small">
                    <InputLabel>Transfer Type</InputLabel>
                    <Select
                      value={filters.transferType}
                      label="Transfer Type"
                      onChange={(e) => handleFilterChange('transferType', e.target.value)}
                    >
                      <MenuItem value="all">All Types</MenuItem>
                      <MenuItem value="BRANCH_TO_BRANCH">Branch → Branch</MenuItem>
                      <MenuItem value="WAREHOUSE_TO_WAREHOUSE">Warehouse → Warehouse</MenuItem>
                      <MenuItem value="BRANCH_TO_WAREHOUSE">Branch → Warehouse</MenuItem>
                      <MenuItem value="WAREHOUSE_TO_BRANCH">Warehouse → Branch</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <AppDateField
                    label="Start Date"
                    value={filters.startDate}
                    onChange={(v) => handleFilterChange('startDate', v)}
                  />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <AppDateField
                    label="End Date"
                    value={filters.endDate}
                    onChange={(v) => handleFilterChange('endDate', v)}
                  />
                </Grid>
              </Grid>
            </Paper>
  )
}

export default TransferFilters
