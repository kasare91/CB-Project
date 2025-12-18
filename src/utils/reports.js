import { getWorkItemPaymentSummary, getTransactionDirection } from '@/app/selectors'

export const filterByDateRange = (items = [], startDate, endDate) => {
  if (!startDate && !endDate) return items
  return items.filter((item) => {
    const date = item.date || item.dueDate || item.createdAt
    if (!date) return false
    if (startDate && date < startDate) return false
    if (endDate && date > endDate) return false
    return true
  })
}

export const computeIncomeByCategory = (transactions = []) =>
  transactions
    .filter((txn) => txn.type === 'income')
    .reduce((acc, txn) => {
      const key = txn.categoryId || 'uncategorized'
      acc[key] = (acc[key] || 0) + Number(txn.amount || 0)
      return acc
    }, {})

export const computeExpensesByCategory = (transactions = []) =>
  transactions
    .filter((txn) => txn.type === 'expense')
    .reduce((acc, txn) => {
      const key = txn.categoryId || 'uncategorized'
      acc[key] = (acc[key] || 0) + Number(txn.amount || 0)
      return acc
    }, {})

export const computeTopCustomers = (transactions = [], parties = [], limit = 10) => {
  const map = {}
  transactions
    .filter((txn) => txn.type === 'income' && txn.partyId)
    .forEach((txn) => {
      map[txn.partyId] = (map[txn.partyId] || 0) + Number(txn.amount || 0)
    })
  const partiesMap = parties.reduce((acc, party) => {
    acc[party.id] = party.name
    return acc
  }, {})
  return Object.entries(map)
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([partyId, total]) => ({ partyId, name: partiesMap[partyId] || 'Unknown', total }))
}

export const computeTopProducts = (products = [], stockMoves = [], limit = 10) => {
  const map = {}
  stockMoves
    .filter((move) => move.type === 'out' && move.reason === 'sale')
    .forEach((move) => {
      map[move.productId] = (map[move.productId] || 0) + Number(move.quantity || 0)
    })
  const productsMap = products.reduce((acc, product) => {
    acc[product.id] = product.name
    return acc
  }, {})
  return Object.entries(map)
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([productId, quantity]) => ({ productId, name: productsMap[productId] || 'Unknown', quantity }))
}

export const computeAccountBalances = (accounts = [], transactions = []) => {
  const balances = accounts.map((account) => ({
    id: account.id,
    name: account.name,
    balance: Number(account.initialBalance || 0),
  }))

  const adjust = (accountId, delta) => {
    const target = balances.find((item) => item.id === accountId)
    if (target) {
      target.balance += delta
    }
  }

  transactions.forEach((txn) => {
    if (txn.type === 'transfer') {
      adjust(txn.fromAccountId, -Number(txn.amount || 0))
      adjust(txn.toAccountId, Number(txn.amount || 0))
      return
    }
    const direction = getTransactionDirection(txn)
    if (!txn.accountId || direction === 'neutral') return
    const delta = direction === 'in' ? Number(txn.amount || 0) : -Number(txn.amount || 0)
    adjust(txn.accountId, delta)
  })

  return balances
}

export const computeNetSummary = (transactions = [], workItems = []) => {
  const totals = transactions.reduce(
    (acc, txn) => {
      const amount = Number(txn.amount || 0)
      if (txn.type === 'income') acc.income += amount
      if (txn.type === 'expense') acc.expense += amount
      return acc
    },
    { income: 0, expense: 0 },
  )

  const receivable = workItems.reduce((sum, workItem) => {
    const summary = getWorkItemPaymentSummary(workItem, transactions)
    return sum + Math.max(Number(workItem.totalAmount || 0) - summary.paidAmount, 0)
  }, 0)

  const payable = transactions.reduce((sum, txn) => {
    if (txn.type !== 'expense') return sum
    const outstanding = Math.max(Number(txn.amount || 0) - Number(txn.paidAmount || 0), 0)
    return sum + outstanding
  }, 0)

  return {
    totalIncome: totals.income,
    totalExpense: totals.expense,
    netProfit: totals.income - totals.expense,
    outstandingReceivables: receivable,
    outstandingPayables: payable,
  }
}
