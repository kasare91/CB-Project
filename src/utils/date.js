const toDate = (value) => {
  if (!value) return null
  const parsed = value instanceof Date ? value : new Date(value)
  return Number.isNaN(parsed.getTime()) ? null : parsed
}

export const nowISO = () => new Date().toISOString()

export const todayISO = () => {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return today.toISOString()
}

export const formatDate = (value, locale = 'en-GB') => {
  const date = toDate(value)
  if (!date) return ''
  return new Intl.DateTimeFormat(locale, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(date)
}

export const formatDateInput = (value) => {
  const date = toDate(value)
  if (!date) return ''
  return date.toISOString().split('T')[0]
}

export const isOverdue = (dateValue, referenceDate = new Date()) => {
  const dueDate = toDate(dateValue)
  if (!dueDate) return false

  const reference = new Date(referenceDate)
  reference.setHours(0, 0, 0, 0)
  return dueDate < reference
}
