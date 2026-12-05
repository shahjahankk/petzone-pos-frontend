import * as yup from 'yup'
import ScopeField from '../../../components/forms/ScopeField'
import SupplierField from '../../../components/forms/SupplierField'

// Validation schema - matches backend validation exactly
export const inventorySchema = yup.object({
  name: yup.string()
    .trim()
    .min(1, 'Item name is required')
    .max(200, 'Item name must be between 1 and 200 characters')
    .required('Item name is required'),
  sku: yup.string()
    .nullable()
    .transform((value) => value === '' ? null : value),
  barcode: yup.string()
    .nullable()
    .transform((value) => value === '' ? null : value),
  description: yup.string()
    .nullable()
    .transform((value) => value === '' ? null : value),
  category: yup.string()
    .nullable()
    .transform((value) => value === '' ? null : value),
  unit: yup.string()
    .nullable()
    .transform((value) => value === '' ? null : value),
  costPrice: yup.number()
    .nullable()
    .transform((value) => value === '' || isNaN(value) ? null : value)
    .min(0, 'Cost price must be a positive number'),
  sellingPrice: yup.number()
    .nullable()
    .transform((value) => value === '' || isNaN(value) ? null : value)
    .min(0, 'Selling price must be a positive number'),
  currentStock: yup.number()
    .nullable()
    .transform((value) => value === '' || isNaN(value) ? null : value)
    .integer('Current stock must be a whole number')
    .min(0, 'Current stock cannot be negative'),
  scopeType: yup.string()
    .nullable()
    .transform((value) => value === '' ? null : value),
  scopeId: yup.string()
    .nullable()
    .transform((value) => value === '' ? null : value),
  supplierId: yup.number()
    .nullable()
    .transform((value) => value === '' ? null : value),
  supplierName: yup.string()
    .nullable()
    .transform((value) => value === '' ? null : value),
  purchaseDate: yup.date()
    .nullable()
    .transform((value) => {
      if (value === '' || !value) return null;
      if (typeof value === 'string' && value.includes('/')) {
        const parts = value.split('/');
        if (parts.length === 3) {
          const day = parts[0].padStart(2, '0');
          const month = parts[1].padStart(2, '0');
          const year = parts[2].length === 2 ? `20${parts[2]}` : parts[2];
          return new Date(`${year}-${month}-${day}`);
        }
      }
      return value;
    }),
  purchasePrice: yup.number()
    .nullable()
    .transform((value) => value === '' || isNaN(value) ? null : value)
    .min(0, 'Purchase price must be a positive number'),
})

// Form fields configuration
export const defaultCategories = [
  { value: 'Food', label: 'Food' },
  { value: 'Accessories', label: 'Accessories' },
  { value: 'Medicine', label: 'Medicine' },
  { value: 'Litters', label: 'Litters' },
  { value: 'Toys', label: 'Toys' },
  { value: 'Grooming', label: 'Grooming' },
  { value: 'Bedding', label: 'Bedding' },
  { value: 'Collars & Leashes', label: 'Collars & Leashes' },
  { value: 'Bowls & Feeders', label: 'Bowls & Feeders' },
  { value: 'Health & Wellness', label: 'Health & Wellness' },
  { value: 'Other', label: 'Other' },
]

export const getFields = (user, categoryOptions, isEdit = false) => {
  const categoryOpts = categoryOptions && categoryOptions.length > 0 ? categoryOptions : defaultCategories
  const baseFields = [
    { name: 'name', label: 'Product Name', type: 'text', required: true },
    {
      name: 'barcode',
      label: 'Barcode',
      type: 'text',
      required: false,
      autoComplete: 'off',
      helperText: 'Click this field, then scan. The scanner fills it automatically.',
      onKeyDown: (event) => {
        // Most USB scanners append Enter; keep that from submitting the form.
        if (event.key === 'Enter') event.preventDefault()
      },
    },
    { name: 'description', label: 'Description', type: 'textarea', required: false },
    {
      name: 'category',
      label: 'Category',
      type: 'select',
      required: true,
      options: categoryOpts
    },
    {
      name: 'unit',
      label: 'Unit',
      type: 'select',
      required: false,
      options: [
        { value: 'piece', label: 'Piece' },
        { value: 'kg', label: 'Kilogram (kg)' },
        { value: 'g', label: 'Gram (g)' },
        { value: 'lb', label: 'Pound (lb)' },
        { value: 'oz', label: 'Ounce (oz)' },
        { value: 'ml', label: 'Milliliter (ml)' },
        { value: 'l', label: 'Liter (l)' },
        { value: 'pack', label: 'Pack' },
        { value: 'box', label: 'Box' },
        { value: 'bag', label: 'Bag' },
        { value: 'set', label: 'Set' },
        { value: 'pair', label: 'Pair' },
        { value: 'tablet', label: 'Tablet' },
        { value: 'capsule', label: 'Capsule' },
        { value: 'bottle', label: 'Bottle' },
        { value: 'tube', label: 'Tube' },
        { value: 'roll', label: 'Roll' },
        { value: 'sheet', label: 'Sheet' },
        { value: 'meter', label: 'Meter' },
        { value: 'cm', label: 'Centimeter (cm)' },
        { value: 'inch', label: 'Inch' },
        { value: 'ft', label: 'Foot (ft)' },
        { value: 'yard', label: 'Yard' },
        { value: 'dozen', label: 'Dozen' },
        { value: 'gross', label: 'Gross' },
        { value: 'other', label: 'Other' },
      ]
    },

    // costPrice — hidden on EDIT
    ...(!isEdit ? [
      { name: 'costPrice', label: 'Cost Price', type: 'number', required: true, step: 0.01 },
    ] : []),

    { name: 'sellingPrice', label: 'Selling Price', type: 'number', required: true, min: 0, step: 0.01 },
    ...(!isEdit ? [
      {
        name: 'currentStock',
        label: 'Opening Stock',
        type: 'number',
        required: true,
        min: 0,
        step: 1,
        helperText: 'After creation, change stock through stock adjustment/purchase/transfer.',
      },
    ] : []),

    // supplierId, supplierName, purchaseDate, purchasePrice — hidden on EDIT
    ...(!isEdit ? [
      {
        name: 'supplierId',
        label: 'Supplier',
        type: 'custom',
        required: false,
        render: ({ register, errors, setValue, watch }) => (
          <SupplierField
            register={register}
            errors={errors}
            setValue={setValue}
            watch={watch}
            label="Supplier"
            required={false}
          />
        )
      },
      { name: 'supplierName', label: 'Supplier Name (Manual)', type: 'text', required: false },
      { name: 'purchaseDate', label: 'Purchase Date', type: 'date', required: false },
      { name: 'purchasePrice', label: 'Purchase Price', type: 'number', required: false, step: 0.01 },
    ] : []),
  ]

  // Scope and opening-stock fields are immutable after creation. Moving an
  // item or overwriting stock here would break its inventory ledger history.
  if (isEdit) return baseFields

  if (user?.role === 'ADMIN') {
    baseFields.push(
      {
        name: 'scopeType',
        label: 'Scope Type',
        type: 'select',
        required: true,
        options: [
          { value: 'BRANCH', label: 'Branch' },
          { value: 'WAREHOUSE', label: 'Warehouse' },
        ]
      },
      {
        name: 'scopeId',
        label: 'Scope Name',
        type: 'custom',
        required: true,
        render: ({ register, errors, setValue, watch }) => (
          <ScopeField
            register={register}
            errors={errors}
            setValue={setValue}
            watch={watch}
            label="Scope Name"
            required={true}
          />
        )
      }
    )
  } else if (user?.role === 'CASHIER' && user?.branchId) {
    baseFields.push(
      {
        name: 'scopeType',
        label: 'Scope Type',
        type: 'text',
        required: true,
        defaultValue: 'BRANCH',
        InputProps: { readOnly: true }
      },
      {
        name: 'scopeId',
        label: 'Branch ID',
        type: 'text',
        required: true,
        defaultValue: user.branchId,
        helperText: user.branchName ? `Branch: ${user.branchName}` : undefined,
        InputProps: { readOnly: true }
      }
    )
  } else if (user?.role === 'WAREHOUSE_KEEPER' && user?.warehouseId) {
    baseFields.push(
      {
        name: 'scopeType',
        label: 'Scope Type',
        type: 'text',
        required: true,
        defaultValue: 'WAREHOUSE',
        InputProps: { readOnly: true }
      },
      {
        name: 'scopeId',
        label: 'Warehouse ID',
        type: 'text',
        required: true,
        defaultValue: user.warehouseId,
        helperText: user.warehouseName ? `Warehouse: ${user.warehouseName}` : undefined,
        InputProps: { readOnly: true }
      }
    )
  } else {
    baseFields.push(
      {
        name: 'scopeType',
        label: 'Scope Type',
        type: 'select',
        required: true,
        options: [
          { value: 'BRANCH', label: 'Branch' },
          { value: 'WAREHOUSE', label: 'Warehouse' },
        ]
      },
      { name: 'scopeId', label: 'Scope Name', type: 'text', required: true }
    )
  }

  return baseFields
}
