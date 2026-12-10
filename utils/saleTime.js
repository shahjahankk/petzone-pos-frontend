import { REPORT_TIME_ZONE } from './reportTime.js'

const WALL = /^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})(?::(\d{2}))?/
const EXPLICIT_TIME_ZONE = /(?:Z|[+-]\d{2}:?\d{2})$/i

const parts = (v) => {
  if (!v) return null
  if (typeof v === 'string') {
    const m = v.match(WALL)
    // MySQL serializes these Pakistan-local DATETIME values as UTC ISO strings.
    if (m && (!EXPLICIT_TIME_ZONE.test(v) || /Z$/i.test(v))) {
      return { y: +m[1], mo: +m[2], d: +m[3], h: +m[4], mi: +m[5], s: +(m[6] || 0) }
    }
  }
  const dt = new Date(v)
  if (isNaN(dt)) return null
  const zoned = new Intl.DateTimeFormat('en-US', {
    timeZone: REPORT_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(dt)
  const values = Object.fromEntries(zoned.map(({ type, value }) => [type, value]))
  return {
    y: Number(values.year),
    mo: Number(values.month),
    d: Number(values.day),
    h: Number(values.hour),
    mi: Number(values.minute),
    s: Number(values.second),
  }
}

// Local Date object carrying the report-timezone values for existing date formatters.
export const saleDate = (v) => {
  const p = parts(v)
  return p ? new Date(p.y, p.mo - 1, p.d, p.h, p.mi, p.s) : null
}

// "05:24 PM"
export const formatSaleTime = (v) => {
  const p = parts(v)
  if (!p) return 'N/A'
  return `${String(p.h % 12 || 12).padStart(2, '0')}:${String(p.mi).padStart(2, '0')} ${p.h >= 12 ? 'PM' : 'AM'}`
}

// Local "YYYY-MM-DD" from a Date (replaces toISOString().split('T')[0])
export const toYMD = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`