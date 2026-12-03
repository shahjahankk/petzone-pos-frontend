'use client'

import React, { useCallback, useEffect, useState } from 'react'
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  IconButton,
  InputLabel,
  MenuItem,
  Select,
  Snackbar,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography
} from '@mui/material'
import { Add, Delete, Edit, Refresh } from '@mui/icons-material'
import withAuth from '../../../../components/auth/withAuth'
import DashboardLayout from '../../../../components/layout/DashboardLayout'
import RouteGuard from '../../../../components/auth/RouteGuard'
import api from '../../../../utils/axios'

const emptyForm = {
  name: '',
  type: 'EXPENSE',
  status: 'ACTIVE',
  sortOrder: '0'
}

const FinancialVoucherCategoriesPage = () => {
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(false)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [formData, setFormData] = useState(emptyForm)
  const [saving, setSaving] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deletingId, setDeletingId] = useState(null)
  const [toast, setToast] = useState({ open: false, message: '', severity: 'info' })

  const loadCategories = useCallback(async () => {
    setLoading(true)
    try {
      const response = await api.get('/financial-voucher-categories?includeInactive=true')
      setCategories(Array.isArray(response.data?.data) ? response.data.data : [])
    } catch (error) {
      setToast({
        open: true,
        message: error.response?.data?.message || 'Failed to load financial voucher categories',
        severity: 'error'
      })
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadCategories()
  }, [loadCategories])

  const openCreate = () => {
    setEditing(null)
    setFormData(emptyForm)
    setDialogOpen(true)
  }

  const openEdit = (category) => {
    setEditing(category)
    setFormData({
      name: category.name || '',
      type: category.type || 'EXPENSE',
      status: category.status || 'ACTIVE',
      sortOrder: String(category.sortOrder ?? 0)
    })
    setDialogOpen(true)
  }

  const closeDialog = () => {
    if (saving) return
    setDialogOpen(false)
    setEditing(null)
  }

  const handleSave = async () => {
    const name = formData.name.trim()
    const sortOrder = Number(formData.sortOrder)
    if (!name) {
      setToast({ open: true, message: 'Category name is required', severity: 'warning' })
      return
    }
    if (!Number.isInteger(sortOrder) || sortOrder < 0) {
      setToast({ open: true, message: 'Sort order must be a non-negative whole number', severity: 'warning' })
      return
    }

    setSaving(true)
    try {
      const payload = { ...formData, name, sortOrder }
      if (editing) {
        await api.put(`/financial-voucher-categories/${editing.id}`, payload)
      } else {
        await api.post('/financial-voucher-categories', payload)
      }
      setToast({
        open: true,
        message: editing ? 'Financial voucher category updated' : 'Financial voucher category created',
        severity: 'success'
      })
      setDialogOpen(false)
      setEditing(null)
      await loadCategories()
    } catch (error) {
      setToast({
        open: true,
        message: error.response?.data?.message || 'Failed to save financial voucher category',
        severity: 'error'
      })
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    setDeletingId(deleteTarget.id)
    try {
      await api.delete(`/financial-voucher-categories/${deleteTarget.id}`)
      setToast({ open: true, message: 'Financial voucher category deleted', severity: 'success' })
      setDeleteTarget(null)
      await loadCategories()
    } catch (error) {
      setToast({
        open: true,
        message: error.response?.data?.message || 'Failed to delete financial voucher category',
        severity: 'error'
      })
    } finally {
      setDeletingId(null)
    }
  }

  const closeToast = () => setToast((current) => ({ ...current, open: false }))

  return (
    <RouteGuard allowedRoles={['ADMIN']}>
      <DashboardLayout>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, gap: 2 }}>
          <Box>
            <Typography variant="h4" fontWeight="bold">
              Financial Voucher Categories
            </Typography>
            <Typography color="text.secondary">
              Manage the categories available when creating financial vouchers.
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button variant="outlined" startIcon={<Refresh />} onClick={loadCategories} disabled={loading}>
              Refresh
            </Button>
            <Button variant="contained" startIcon={<Add />} onClick={openCreate}>
              Add Category
            </Button>
          </Box>
        </Box>

        <Card>
          <CardContent>
            {loading ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
                <CircularProgress />
              </Box>
            ) : (
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Category name</TableCell>
                    <TableCell>Voucher type</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Sort order</TableCell>
                    <TableCell align="right">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {categories.map((category) => (
                    <TableRow key={category.id}>
                      <TableCell>{category.name}</TableCell>
                      <TableCell>{category.type}</TableCell>
                      <TableCell>
                        <Chip
                          size="small"
                          label={category.status}
                          color={category.status === 'ACTIVE' ? 'success' : 'default'}
                        />
                      </TableCell>
                      <TableCell>{category.sortOrder ?? 0}</TableCell>
                      <TableCell align="right">
                        <Tooltip title="Edit category">
                          <IconButton size="small" onClick={() => openEdit(category)}>
                            <Edit />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Delete category">
                          <span>
                            <IconButton
                              size="small"
                              color="error"
                              onClick={() => setDeleteTarget(category)}
                              disabled={deletingId === category.id}
                            >
                              {deletingId === category.id ? <CircularProgress size={18} /> : <Delete />}
                            </IconButton>
                          </span>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                  ))}
                  {categories.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={5} align="center">
                        No financial voucher categories found.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        <Dialog open={dialogOpen} onClose={closeDialog} maxWidth="sm" fullWidth>
          <DialogTitle>{editing ? 'Edit Financial Voucher Category' : 'Add Financial Voucher Category'}</DialogTitle>
          <DialogContent>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
              <TextField
                label="Category name"
                value={formData.name}
                onChange={(event) => setFormData((current) => ({ ...current, name: event.target.value }))}
                required
                fullWidth
                autoFocus
              />
              <FormControl fullWidth>
                <InputLabel>Voucher type</InputLabel>
                <Select
                  label="Voucher type"
                  value={formData.type}
                  onChange={(event) => setFormData((current) => ({ ...current, type: event.target.value }))}
                >
                  <MenuItem value="INCOME">Income</MenuItem>
                  <MenuItem value="EXPENSE">Expense</MenuItem>
                  <MenuItem value="TRANSFER">Transfer</MenuItem>
                </Select>
              </FormControl>
              <FormControl fullWidth>
                <InputLabel>Status</InputLabel>
                <Select
                  label="Status"
                  value={formData.status}
                  onChange={(event) => setFormData((current) => ({ ...current, status: event.target.value }))}
                >
                  <MenuItem value="ACTIVE">Active</MenuItem>
                  <MenuItem value="INACTIVE">Inactive</MenuItem>
                </Select>
              </FormControl>
              <TextField
                label="Sort order"
                type="number"
                value={formData.sortOrder}
                onChange={(event) => setFormData((current) => ({ ...current, sortOrder: event.target.value }))}
                inputProps={{ min: 0, step: 1 }}
                fullWidth
              />
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={closeDialog} disabled={saving}>Cancel</Button>
            <Button onClick={handleSave} variant="contained" disabled={saving}>
              {saving ? <CircularProgress size={20} /> : editing ? 'Save changes' : 'Create category'}
            </Button>
          </DialogActions>
        </Dialog>

        <Dialog open={Boolean(deleteTarget)} onClose={() => setDeleteTarget(null)}>
          <DialogTitle>Delete financial voucher category?</DialogTitle>
          <DialogContent>
            <Typography>
              “{deleteTarget?.name}” will no longer be available for new vouchers.
            </Typography>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setDeleteTarget(null)} disabled={deletingId !== null}>Cancel</Button>
            <Button onClick={handleDelete} color="error" variant="contained" disabled={deletingId !== null}>
              {deletingId !== null ? <CircularProgress size={20} /> : 'Delete'}
            </Button>
          </DialogActions>
        </Dialog>

        <Snackbar
          open={toast.open}
          autoHideDuration={4000}
          onClose={closeToast}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        >
          <Alert onClose={closeToast} severity={toast.severity} variant="filled" sx={{ width: '100%' }}>
            {toast.message}
          </Alert>
        </Snackbar>
      </DashboardLayout>
    </RouteGuard>
  )
}

export default withAuth(FinancialVoucherCategoriesPage)
