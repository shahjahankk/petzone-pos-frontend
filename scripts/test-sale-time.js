const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')

const source = fs.readFileSync(path.join(__dirname, '../utils/saleTime.js'), 'utf8')
  .replace(/^import \{ REPORT_TIME_ZONE \} from '\.\/reportTime'\s*$/m, "const REPORT_TIME_ZONE = 'Asia/Karachi'")
  .replace(/\bexport const\b/g, 'const')
  .concat('\nmodule.exports = { saleDate, formatSaleTime, toYMD }\n')

const loaded = { exports: {} }
new Function('module', 'exports', source)(loaded, loaded.exports)

const { saleDate, formatSaleTime, toYMD } = loaded.exports

const utcLateSale = '2026-12-03T19:11:26.000Z'
assert.strictEqual(toYMD(saleDate(utcLateSale)), '2026-12-04')
assert.strictEqual(formatSaleTime(utcLateSale), '12:11 AM')

const reportLocalTime = '2026-12-03 14:32:59'
assert.strictEqual(toYMD(saleDate(reportLocalTime)), '2026-12-03')
assert.strictEqual(formatSaleTime(reportLocalTime), '02:32 PM')

console.log('Pakistan-time sale display checks passed')
