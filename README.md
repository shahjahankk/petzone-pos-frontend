1# 🏪 PetzonePOS Frontend

A comprehensive React-based frontend application for multi-location point-of-sale operations.

## 🚀 Quick Start

```bash
# Clone and install
git clone <repository-url>
cd frontend-petzonepos
npm install

# Setup environment
cp .env.example .env.local
# Edit .env.local with your configuration

# Start development
npm run dev
```

## 📋 Features

- **🔐 Authentication**: JWT-based auth with role-based access control
- **🏢 Multi-location**: Branch and warehouse management
- **📦 Inventory**: Product catalog and stock tracking
- **💰 Sales & POS**: Point-of-sale operations
- **👥 User Management**: Admin user management
- **📊 Analytics**: Real-time dashboard and reporting
- **⚡ Performance**: Intelligent caching and optimization
- **🛡️ Error Handling**: Comprehensive error management

## 🏗️ Tech Stack

- **Next.js 16** with App Router
- **Material-UI 7** for components
- **Redux Toolkit** for state management
- **Axios** for API calls
- **React Hook Form** for forms
- **Node.js built-in assertions** for the scripted tests (no Jest)

## 📚 Documentation

- [Component & Module Usage Map](docs/architecture/component-usage.md)

## 🧪 Testing

The repository does not ship a full Jest suite. Tests are runnable Node scripts:

```bash
npm test                # Run all scripted behavior checks
npm run test:pos        # POS terminal helper/behavior checks
npm run test:inventory  # Inventory client-side filter/scope checks
npm run test:financial-vouchers  # Financial voucher export/form helper checks
npm run test:transfers  # Transfer request/display helper checks
npm run test:purchase-orders  # Purchase order form/payload helper checks
```

`test:pos` imports the shared POS helpers from `utils/posTerminalHelpers.mjs`;
`test:inventory` imports the pure inventory filtering helpers from
`app/dashboard/inventory/inventoryFiltering.mjs`; `test:financial-vouchers`
imports the pure financial voucher helpers from
`app/dashboard/financial-vouchers/financialVoucherHelpers.mjs`; `test:transfers`
imports the pure transfer helpers from
`app/dashboard/transfers/transferHelpers.mjs`; `test:purchase-orders` imports
the pure purchase order helpers from
`app/dashboard/purchase-orders/purchaseOrderHelpers.mjs`. Each asserts behavior.

## 🛠️ Development

```bash
npm run dev          # Development server (port 3000, webpack)
npm run build        # Production build (webpack)
npm run start        # Start production server (port 3000)
npm run lint         # ESLint 9 flat config
npm run test:pos     # POS terminal behavior checks
npm run test:financial-vouchers  # Financial voucher behavior checks
npm run test:transfers  # Transfer behavior checks
npm run test:purchase-orders  # Purchase order behavior checks
```

## 🚀 Deployment

```bash
npm run build
npm run start
```

## 📄 License

MIT License - see [LICENSE](LICENSE) file.

---

**Version**: 1.0.0 | **Status**: Production Ready ✅