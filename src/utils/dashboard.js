import { formatDateInput } from '@/utils/date'
import {
  getWorkItemPaymentSummary,
  isTransactionOverdue,
  isWorkItemOverdue,
  getTransactionDirection,
  selectTotalOverdue,
} from '@/app/selectors'

const todayISO = () => formatDateInput(new Date())
const filterActive = (items = []) => items.filter((item) => !item?.isDeleted)

export const computeTodayMoneyIn = (transactions = []) => {
  const today = todayISO()
  return transactions.reduce((sum, transaction) => {
    if (!transaction?.date || transaction.date !== today) return sum
    if (transaction.type === 'transfer') return sum
    return getTransactionDirection(transaction) === 'in'
      ? sum + Number(transaction.amount || 0)
      : sum
  }, 0)
}

export const computeTodayMoneyOut = (transactions = []) => {
  const today = todayISO()
  return transactions.reduce((sum, transaction) => {
    if (!transaction?.date || transaction.date !== today) return sum
    if (transaction.type === 'transfer') return sum
    return getTransactionDirection(transaction) === 'out'
      ? sum + Number(transaction.amount || 0)
      : sum
  }, 0)
}

export const computeTotalOverdueAmount = (transactions = [], workItems = []) =>
  selectTotalOverdue(transactions, workItems)

export const getOverdueAlerts = (transactions = [], workItems = [], parties = []) => {
  const partiesMap = mapById(parties)
  const activeWorkItems = filterActive(workItems)
  const alerts = []

  transactions.forEach((transaction) => {
    if (!isTransactionOverdue(transaction)) return
    if (transaction.type !== 'income' && transaction.type !== 'expense') return
    const outstanding = Math.max(
      Number(transaction.amount || 0) - Number(transaction.paidAmount || 0),
      0,
    )
    if (!outstanding) return
    alerts.push({
      id: transaction.id,
      type: 'transaction',
      label: transaction.description || 'Transaction',
      partyId: transaction.partyId || null,
      counterparty: partiesMap[transaction.partyId]?.name || 'No party',
      amount: outstanding,
      dueDate: transaction.dueDate,
      daysOverdue: computeDaysOverdue(transaction.dueDate),
    })
  })

  activeWorkItems.forEach((workItem) => {
    const summary = getWorkItemPaymentSummary(workItem, transactions)
    if (!isWorkItemOverdue(workItem, summary.paidAmount)) return
    const outstanding = Math.max(Number(workItem.totalAmount || 0) - summary.paidAmount, 0)
    if (!outstanding) return
    alerts.push({
      id: workItem.id,
      type: 'workItem',
      label: workItem.number || workItem.description || 'Work item',
      partyId: workItem.partyId || null,
      counterparty: partiesMap[workItem.partyId]?.name || 'No party',
      amount: outstanding,
      dueDate: workItem.dueDate,
      daysOverdue: computeDaysOverdue(workItem.dueDate),
    })
  })

  return alerts
    .filter((alert) => alert.daysOverdue > 0)
    .sort((a, b) => b.daysOverdue - a.daysOverdue)
    .slice(0, 5)
}

export const getActiveWorkItemCount = (workItems = []) =>
  filterActive(workItems).filter((item) => item.status !== 'closed').length

export const getRecentTransactions = (transactions = [], limit = 10) =>
  [...transactions]
    .sort((a, b) => {
      if (a.date === b.date) {
        return new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
      }
      return a.date < b.date ? 1 : -1
    })
    .slice(0, limit)

const mapById = (items = []) => {
  return items.reduce((acc, item) => {
    acc[item.id] = item
    return acc
  }, {})
}

const computeDaysOverdue = (dueDate) => {
  if (!dueDate) return 0
  const due = new Date(dueDate)
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  if (Number.isNaN(due.getTime())) return 0
  const diff = Math.floor((today - due) / (1000 * 60 * 60 * 24))
  return diff > 0 ? diff : 0
}
