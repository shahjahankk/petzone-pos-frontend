import * as yup from 'yup'
import {
  CheckCircle as CheckIcon,
  Pending as PendingIcon,
  Cancel as CancelIcon
} from '@mui/icons-material'

const defaultCategories = ['General', 'Food', 'Accessories', 'Medicine', 'Toys', 'Grooming', 'Other']

const statusConfig = {
  PENDING:   { color: 'warning', icon: <PendingIcon />, label: 'Pending' },
  ORDERED:   { color: 'warning', icon: <PendingIcon />, label: 'Ordered' },
  COMPLETED: { color: 'success', icon: <CheckIcon />,   label: 'Completed' },
  CANCELLED: { color: 'error',   icon: <CancelIcon />,  label: 'Cancelled' }
}

const purchaseOrderSchema = yup.object({
  supplierId:       yup.number().typeError('Supplier is required').required('Supplier is required'),
  scopeType:        yup.string().oneOf(['BRANCH', 'WAREHOUSE']).required('Scope type is required'),
  scopeId:          yup.number().typeError('Scope is required').required('Scope is required'),
  orderDate:        yup.date().typeError('Valid order date is required').required('Order date is required')
    .transform((value) => {
      if (!value) return null
      if (typeof value === 'string' && value.includes('/')) {
        const [d, m, y] = value.split('/')
        return new Date(`${y.length === 2 ? '20'+y : y}-${m.padStart(2,'0')}-${d.padStart(2,'0')}`)
      }
      return value
    }),
  expectedDelivery: yup.date().nullable().notRequired()
    .transform((value) => {
      if (!value) return null
      if (typeof value === 'string' && value.includes('/')) {
        const [d, m, y] = value.split('/')
        return new Date(`${y.length === 2 ? '20'+y : y}-${m.padStart(2,'0')}-${d.padStart(2,'0')}`)
      }
      return value
    }),
  notes: yup.string().nullable().notRequired(),
  items: yup.array().of(
    yup.object({
      itemName:        yup.string().required('Item name is required'),
      itemSku:         yup.string().nullable().notRequired(),
      itemBarcode:     yup.string().nullable().notRequired(),
      itemDescription: yup.string().nullable().notRequired(),
      quantityOrdered: yup.number().typeError('Quantity must be a number').min(1).required('Quantity is required'),
      unitPrice:       yup.number().typeError('Price must be a number').min(0).required('Cost price is required'),
      sellingPrice:    yup.number().typeError('Must be a number').min(0).nullable().notRequired(),
      notes:           yup.string().nullable().notRequired()
    })
  ).min(1, 'At least one item is required')
})

export { defaultCategories, statusConfig, purchaseOrderSchema }
