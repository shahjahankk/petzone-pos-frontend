export const REPORT_TIME_ZONE = 'Asia/Karachi'

const pakistanDate = (dayOffset = 0) => {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: REPORT_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date())
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]))

  return new Date(
    Number(values.year),
    Number(values.month) - 1,
    Number(values.day) + dayOffset,
    12
  )
}

export const reportToday = () => pakistanDate()
export const reportDaysAgo = (days) => pakistanDate(-days)

export const reportMonthStart = () => {
  const today = pakistanDate()
  return new Date(today.getFullYear(), today.getMonth(), 1, 12)
}
