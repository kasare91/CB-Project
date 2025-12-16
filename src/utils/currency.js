const formatNumber = (amount) => {
  const fixed = Number(amount || 0).toFixed(2)
  return fixed.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
}

export const formatCurrency = (amount, options = {}) => {
  const { showSymbol = true } = options
  const formatted = formatNumber(Math.abs(amount))
  const symbol = showSymbol ? '₵ ' : ''
  if (Number(amount) < 0) {
    return `- ${symbol}${formatted}`
  }
  return `${symbol}${formatted}`
}
