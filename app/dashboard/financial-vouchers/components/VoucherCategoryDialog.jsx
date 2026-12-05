'use client'
import {
  Grid,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TableContainer,
  Paper,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  IconButton,
} from '@mui/material'
import { Edit, Delete } from '@mui/icons-material'

const VoucherCategoryDialog = ({
  categoryDialog,
  setCategoryDialog,
  categories,
  onSave,
  onDelete,
}) => {
  return (
    <Dialog open={categoryDialog.open} onClose={() => setCategoryDialog({ ...categoryDialog, open: false })} maxWidth="md" fullWidth>
      <DialogTitle>Manage Voucher Categories</DialogTitle>
      <DialogContent>
        <Grid container spacing={2} sx={{ mt: 0.5 }}>
          <Grid item xs={12} sm={4}><TextField fullWidth size="small" label="Category Name" value={categoryDialog.name} onChange={(e)=>setCategoryDialog(d=>({...d,name:e.target.value}))} /></Grid>
          <Grid item xs={12} sm={3}><FormControl fullWidth size="small"><InputLabel>Type</InputLabel><Select label="Type" value={categoryDialog.type} onChange={(e)=>setCategoryDialog(d=>({...d,type:e.target.value}))}><MenuItem value="INCOME">INCOME</MenuItem><MenuItem value="EXPENSE">EXPENSE</MenuItem><MenuItem value="TRANSFER">TRANSFER</MenuItem></Select></FormControl></Grid>
          <Grid item xs={12} sm={3}><FormControl fullWidth size="small"><InputLabel>Status</InputLabel><Select label="Status" value={categoryDialog.status} onChange={(e)=>setCategoryDialog(d=>({...d,status:e.target.value}))}><MenuItem value="ACTIVE">ACTIVE</MenuItem><MenuItem value="INACTIVE">INACTIVE</MenuItem></Select></FormControl></Grid>
          <Grid item xs={12} sm={2}><Button fullWidth variant="contained" onClick={onSave}>{categoryDialog.id ? 'Update' : 'Add'}</Button></Grid>
        </Grid>
        <TableContainer component={Paper} sx={{ mt: 2 }}>
          <Table size="small">
            <TableHead><TableRow><TableCell>Name</TableCell><TableCell>Type</TableCell><TableCell>Status</TableCell><TableCell align="right">Actions</TableCell></TableRow></TableHead>
            <TableBody>
              {(categories||[]).map(c => (
                <TableRow key={c.id}>
                  <TableCell>{c.name}</TableCell><TableCell>{c.type}</TableCell><TableCell>{c.status}</TableCell>
                  <TableCell align="right">
                    <IconButton size="small" onClick={()=>setCategoryDialog({open:true,id:c.id,name:c.name,type:c.type,status:c.status})}><Edit fontSize="small"/></IconButton>
                    <IconButton size="small" color="error" onClick={()=>onDelete(c.id)}><Delete fontSize="small"/></IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </DialogContent>
      <DialogActions><Button onClick={()=>setCategoryDialog(d=>({...d,open:false}))}>Close</Button></DialogActions>
    </Dialog>
  )
}

export default VoucherCategoryDialog
