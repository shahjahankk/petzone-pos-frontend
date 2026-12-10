'use client'
import React, { useEffect, useMemo, useRef } from 'react'
import { useTheme } from '@mui/material/styles'
import {
  Autocomplete,
  Box,
  Button,
  Card,
  CardContent,
  Checkbox,
  IconButton,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
  alpha
} from '@mui/material'
import {
  AddCircleOutline as AddRowIcon,
  DeleteSweep as DeleteSweepIcon,
  QrCodeScanner as BarcodeIcon,
  Search as SearchIcon
} from '@mui/icons-material'

export function OrderItemsTable({ items, formErrors, inventoryOptions, categoryOptions, onItemChange, onAddItemBelow, onDeleteSelected, selectedRows, onRowSelect, onSelectAll, getItemSearchState, updateItemSearchState, handleItemSearchChange, handleItemSelect }) {
  const allSelected  = items.length > 0 && selectedRows.length === items.length
  const someSelected = selectedRows.length > 0 && selectedRows.length < items.length
  return (
    <Box sx={{ overflow: 'visible' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.5 }}>
        <Typography variant="h6" fontWeight="bold">Order Items</Typography>
        <Button variant="outlined" color="error" size="small" startIcon={<DeleteSweepIcon />}
          disabled={selectedRows.length === 0} onClick={onDeleteSelected}
          sx={{ opacity: selectedRows.length === 0 ? 0.4 : 1 }}>
          Delete Selected {selectedRows.length > 0 ? `(${selectedRows.length})` : ''}
        </Button>
      </Box>
      <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', px: 1, mb: 0.5, color: 'text.secondary' }}>
        <Box sx={{ flexShrink: 0, width: 36, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Checkbox size="small" checked={allSelected} indeterminate={someSelected}
            onChange={(e) => onSelectAll(e.target.checked)} sx={{ p: 0 }} />
        </Box>
        <Box sx={{ flexShrink: 0, width: 36 }} />
        <Box sx={{ flex: 5 }}><Typography variant="caption" fontWeight="600"># Item Name</Typography></Box>
        <Box sx={{ flexShrink: 0, width: 170 }}><Typography variant="caption" fontWeight="600">Barcode / SKU</Typography></Box>
        <Box sx={{ flex: 2 }}><Typography variant="caption" fontWeight="600">Category</Typography></Box>
        {/* SKU is system-generated on save — field hidden from create/edit PO form */}
        {/* <Box sx={{ flex: 1 }}><Typography variant="caption" fontWeight="600">SKU</Typography></Box> */}
        <Box sx={{ flexShrink: 0, width: 90 }}><Typography variant="caption" fontWeight="600">Qty</Typography></Box>
        <Box sx={{ flexShrink: 0, width: 140 }}>
          <Typography variant="caption" fontWeight="600">Cost Price *</Typography>
          <Typography variant="caption" sx={{ display: 'block', color: 'text.disabled', fontSize: '0.6rem' }}>what you paid</Typography>
        </Box>
        <Box sx={{ flexShrink: 0, width: 140 }}>
          <Typography variant="caption" fontWeight="600">Selling Price</Typography>
          <Typography variant="caption" sx={{ display: 'block', color: 'text.disabled', fontSize: '0.6rem' }}>optional</Typography>
        </Box>
        <Box sx={{ flexShrink: 0, width: 130 }}><Typography variant="caption" fontWeight="600">Total Cost</Typography></Box>
        <Box sx={{ flexShrink: 0, width: 50 }} />
      </Box>
      {items.map((item, index) => (
        <ItemRow key={index} index={index} item={item} formErrors={formErrors}
          inventoryOptions={inventoryOptions} categoryOptions={categoryOptions}
          isSelected={selectedRows.includes(index)} isLast={index === items.length - 1}
          onItemChange={onItemChange} onAddBelow={() => onAddItemBelow(index)}
          onSelect={(checked) => onRowSelect(index, checked)} totalItems={items.length}
          getItemSearchState={getItemSearchState} updateItemSearchState={updateItemSearchState}
          handleItemSearchChange={handleItemSearchChange} handleItemSelect={handleItemSelect} />
      ))}
    </Box>
  )
}

function ItemRow({ index, item, formErrors, inventoryOptions, categoryOptions, isSelected, isLast, onItemChange, onAddBelow, onSelect, getItemSearchState, updateItemSearchState, handleItemSearchChange, handleItemSelect }) {
  const theme     = useTheme()
  const addBtnRef = useRef(null)

  const filteredItems = useMemo(() => {
    const q = (item.itemName || '').toLowerCase()
    if (!q) return []
    return inventoryOptions.filter(p =>
      String(p.name || '').toLowerCase().includes(q) ||
      String(p.sku || '').toLowerCase().includes(q) ||
      String(p.barcode || '').toLowerCase().includes(q) ||
      String(p.category || '').toLowerCase().includes(q)
    ).slice(0, 12)
  }, [item.itemName, inventoryOptions])

  useEffect(() => {
    const state = getItemSearchState(index)
    if (!state.open) updateItemSearchState(index, { highlightIndex: -1 })
    else if (filteredItems.length > 0) updateItemSearchState(index, { highlightIndex: 0 })
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filteredItems, index])

  useEffect(() => {
    const state = getItemSearchState(index)
    if (state.open && state.highlightIndex >= 0) {
      const el = document.getElementById(`po-item-${index}-${state.highlightIndex}`)
      if (el) el.scrollIntoView({ block: 'nearest' })
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index])

  const handleAddKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onAddBelow() }
  }

  const handleBarcodeEnter = (event) => {
    if (event.key !== 'Enter') return
    event.preventDefault()
    const code = String(item.itemBarcode || '').trim().toLowerCase()
    if (!code) return
    const product = inventoryOptions.find(p =>
      String(p.barcode || '').trim().toLowerCase() === code ||
      String(p.sku || '').trim().toLowerCase() === code
    )
    if (product) handleItemSelect(index, product)
  }

  return (
    <Card sx={{
      mb: 1.5, overflow: 'visible',
      border: isSelected ? '1.5px solid' : isLast ? '1px solid' : '1px solid transparent',
      borderColor: isSelected ? 'error.main' : isLast ? 'primary.main' : 'divider',
      bgcolor: isSelected ? (t) => alpha(t.palette.error.main, 0.04) : 'background.paper',
      transition: 'border-color 0.15s, background-color 0.15s'
    }}>
      <CardContent sx={{ p: 1.5, '&:last-child': { pb: 1.5 }, overflow: 'visible' }}>
        <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', width: '100%' }}>

          <Box sx={{ flexShrink: 0, width: 36, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Checkbox size="small" checked={isSelected} onChange={(e) => onSelect(e.target.checked)} sx={{ p: 0 }} />
          </Box>

          <Box sx={{ flexShrink: 0, width: 36 }}>
            <Typography variant="body2" fontWeight="bold" sx={{
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              width: 28, height: 28, color: 'white', borderRadius: '50%', fontSize: 12,
              bgcolor: isSelected ? 'error.main' : 'primary.main'
            }}>
              {index + 1}
            </Typography>
          </Box>

          <Box sx={{ flex: 5, minWidth: 0, position: 'relative' }}>
            <TextField fullWidth size="small" label="Item Name *"
              error={!!formErrors[`items[${index}].itemName`]}
              helperText={formErrors[`items[${index}].itemName`]}
              placeholder="Search or type item..."
              value={item.itemName || ''}
              onChange={(e) => handleItemSearchChange(index, e.target.value)}
              onFocus={() => { if (item.itemName?.length >= 1) updateItemSearchState(index, { open: true }) }}
              onBlur={() => { setTimeout(() => updateItemSearchState(index, { open: false, highlightIndex: -1 }), 150) }}
              onKeyDown={(e) => {
                const state = getItemSearchState(index)
                if (e.key === 'Escape') updateItemSearchState(index, { open: false, highlightIndex: -1 })
                if (e.key === 'Tab' && item.itemName) updateItemSearchState(index, { open: false, highlightIndex: -1 })
                if (state.open && filteredItems.length > 0) {
                  if (e.key === 'ArrowDown')      { e.preventDefault(); updateItemSearchState(index, { highlightIndex: Math.min(state.highlightIndex + 1, filteredItems.length - 1) }) }
                  else if (e.key === 'ArrowUp')   { e.preventDefault(); updateItemSearchState(index, { highlightIndex: Math.max(state.highlightIndex - 1, 0) }) }
                  else if (e.key === 'Enter' && state.highlightIndex >= 0) { e.preventDefault(); handleItemSelect(index, filteredItems[state.highlightIndex]) }
                }
              }}
              InputProps={{ startAdornment: <SearchIcon sx={{ mr: 0.5, color: 'text.disabled', fontSize: 18 }} /> }}
            />
            {getItemSearchState(index).open && filteredItems.length > 0 && (
              <Paper sx={{ position: 'absolute', top: '100%', left: 0, right: 0, zIndex: 1400, maxHeight: 320, overflowY: 'auto', boxShadow: 6, border: `1px solid ${theme.palette.primary.main}`, borderTop: 'none', borderRadius: '0 0 8px 8px' }}>
                {filteredItems.map((product, pi) => (
                  <Box key={product.sku || product.name} id={`po-item-${index}-${pi}`}
                    onMouseDown={(e) => { e.preventDefault(); handleItemSelect(index, product) }}
                    sx={{
                      px: 2, py: 1.25, cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                      borderBottom: `1px solid ${alpha(theme.palette.divider, 0.4)}`,
                      bgcolor: pi === getItemSearchState(index).highlightIndex ? alpha(theme.palette.primary.main, 0.2) : 'transparent',
                      '&:hover': { bgcolor: alpha(theme.palette.primary.main, 0.08) },
                      '&:last-child': { borderBottom: 'none' }
                    }}>
                    <Box>
                      <Typography variant="body2" sx={{ fontWeight: 600, fontSize: '0.9rem' }}>{product.name}</Typography>
                      <Typography variant="caption" color="text.secondary">
                        SKU: {product.sku || '—'}{product.category ? ` · ${product.category}` : ''}{product.costPrice ? ` · Cost: ${product.costPrice}` : ''}{product.sellingPrice ? ` · Sell: ${product.sellingPrice}` : ''}
                      </Typography>
                    </Box>
                  </Box>
                ))}
              </Paper>
            )}
            {getItemSearchState(index).open && item.itemName?.length >= 2 && filteredItems.length === 0 && (
              <Paper sx={{ position: 'absolute', top: '100%', left: 0, right: 0, zIndex: 1400, p: 2, boxShadow: 4, borderRadius: '0 0 8px 8px' }}>
                <Typography variant="body2" color="text.secondary">No items found matching &quot;{item.itemName}&quot;</Typography>
              </Paper>
            )}
          </Box>

          <Box sx={{ flexShrink: 0, width: 170 }}>
            <TextField
              fullWidth
              size="small"
              label="Scan Barcode"
              value={item.itemBarcode || ''}
              onChange={(e) => onItemChange(index, 'itemBarcode', e.target.value)}
              onKeyDown={handleBarcodeEnter}
              autoComplete="off"
              helperText="Click, then scan"
              InputProps={{
                startAdornment: <BarcodeIcon sx={{ mr: 0.5, color: 'text.disabled', fontSize: 18 }} />
              }}
            />
          </Box>

          <Box sx={{ flex: 2, minWidth: 0 }}>
            <Autocomplete freeSolo size="small" options={categoryOptions}
              getOptionLabel={(o) => typeof o === 'string' ? o : o}
              value={item.itemCategory || 'General'}
              onChange={(_, v) => onItemChange(index, 'itemCategory', typeof v === 'string' ? v : (v || 'General'))}
              onInputChange={(_, v) => onItemChange(index, 'itemCategory', v)}
              renderInput={(params) => <TextField {...params} label="Category" size="small" />}
            />
          </Box>

          {/* SKU is auto-generated by the backend — no manual entry on create/edit PO */}
          {/*
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <TextField fullWidth size="small" label="SKU"
              value={item.itemSku || ''}
              helperText="Auto-generated by system"
              InputProps={{ readOnly: true }} />
          </Box>
          */}

          <Box sx={{ flexShrink: 0, width: 90 }}>
            <TextField fullWidth size="small" label="Qty *" type="number"
              value={item.quantityOrdered}
              onChange={(e) => onItemChange(index, 'quantityOrdered', parseInt(e.target.value) || 0)}
              error={!!formErrors[`items[${index}].quantityOrdered`]}
              helperText={formErrors[`items[${index}].quantityOrdered`]}
              inputProps={{ min: 1 }} />
          </Box>

          <Box sx={{ flexShrink: 0, width: 140 }}>
            <TextField fullWidth size="small" label="Cost Price *" type="number"
              inputProps={{ step: '0.01' }}
              value={item.unitPrice}
              onChange={(e) => onItemChange(index, 'unitPrice', parseFloat(e.target.value) || 0)}
              error={!!formErrors[`items[${index}].unitPrice`]}
              helperText={formErrors[`items[${index}].unitPrice`] || 'What you paid'} />
          </Box>

          <Box sx={{ flexShrink: 0, width: 140 }}>
            <TextField fullWidth size="small" label="Selling Price" type="number"
              inputProps={{ step: '0.01' }} placeholder="Optional"
              value={item.sellingPrice === null || item.sellingPrice === undefined ? '' : item.sellingPrice}
              onChange={(e) => { const val = e.target.value; onItemChange(index, 'sellingPrice', val === '' ? null : parseFloat(val) || 0) }}
              error={!!formErrors[`items[${index}].sellingPrice`]}
              helperText={formErrors[`items[${index}].sellingPrice`] || 'Leave blank to keep existing'}
              sx={{ '& .MuiInputBase-input::placeholder': { fontSize: '0.75rem' } }} />
          </Box>

          <Box sx={{ flexShrink: 0, width: 130 }}>
            <TextField fullWidth size="small" label="Total Cost"
              value={(item.quantityOrdered * item.unitPrice).toFixed(2)}
              InputProps={{ readOnly: true }}
              sx={{ '& .MuiInputBase-input.Mui-readOnly': { bgcolor: (t) => alpha(t.palette.primary.main, 0.04) } }} />
          </Box>

          <Box sx={{ flexShrink: 0, width: 50, textAlign: 'center' }}>
            <Tooltip title="Add row below" arrow>
              <IconButton ref={addBtnRef} size="small" onClick={onAddBelow} onKeyDown={handleAddKeyDown}
                color="primary" tabIndex={0} aria-label={`Add new item row below row ${index + 1}`}
                sx={{ bgcolor: (t) => alpha(t.palette.primary.main, 0.08), '&:hover': { bgcolor: (t) => alpha(t.palette.primary.main, 0.18) } }}>
                <AddRowIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          </Box>

        </Box>
      </CardContent>
    </Card>
  )
}

// ── Main Page ────────────────────────────────────────────────────────────────
