const startOfToday = () => {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return today
}

const parseDate = (value) => {
  if (!value) return null
  const parsed = new Date(value)
  return Number.isNaN(parsed.getTime()) ? null : parsed
}

const filterActive = (items = []) => items.filter((item) => !item?.isDeleted)

export const getTransactionDirection = (transaction) => {
  if (transaction?.direction) {
    return transaction.direction
  }

  switch (transaction?.type) {
    case 'expense':
      return 'out'
    case 'income':
    case 'payment':
      return 'in'
    default:
      return 'neutral'
  }
}

export const selectAccountBalance = (accountId, transactions = []) => {
  if (!accountId) return 0

  return transactions.reduce((total, txn) => {
    if (txn.type === 'transfer') {
      if (txn.toAccountId === accountId) {
        return total + Number(txn.amount || 0)
      }
      if (txn.fromAccountId === accountId) {
        return total - Number(txn.amount || 0)
      }

      return total
    }

    if (txn.accountId !== accountId) {
      return total
    }

    const direction = getTransactionDirection(txn)
    const amount = Number(txn.amount || 0)
    if (direction === 'out') {
      return total - amount
    }
    if (direction === 'in') {
      return total + amount
    }
    return total
  }, 0)
}

export const selectPartyReceivable = (
  partyId,
  transactions = [],
  workItems = [],
) => {
  if (!partyId) return 0
  const activeWorkItems = filterActive(workItems)

  const receivableFromTransactions = transactions.reduce((sum, txn) => {
    if (
      txn.partyId === partyId &&
      txn.type === 'income' &&
      Number(txn.amount || 0) > Number(txn.paidAmount || 0)
    ) {
      return sum + (Number(txn.amount) - Number(txn.paidAmount || 0))
    }
    return sum
  }, 0)

  const receivableFromWorkItems = activeWorkItems.reduce((sum, workItem) => {
    if (workItem.partyId !== partyId) return sum
    const { outstanding } = getWorkItemPaymentSummary(workItem, transactions)
    return sum + outstanding
  }, 0)

  return receivableFromTransactions + receivableFromWorkItems
}

export const selectPartyPayable = (partyId, transactions = []) => {
  if (!partyId) return 0

  return transactions.reduce((sum, txn) => {
    if (
      txn.partyId === partyId &&
      txn.type === 'expense' &&
      Number(txn.amount || 0) > Number(txn.paidAmount || 0)
    ) {
      return sum + (Number(txn.amount) - Number(txn.paidAmount || 0))
    }
    return sum
  }, 0)
}

export const getWorkItemPaymentSummary = (workItem, transactions = []) => {
  if (!workItem) {
    return { paidAmount: 0, outstanding: 0, paymentStatus: 'pending' }
  }

  const deposit = Number(workItem.deposit || 0)
  const totalAmount = Number(workItem.totalAmount || 0)

  const paymentsFromTransactions = transactions.reduce((sum, txn) => {
    if (txn.type !== 'payment' || txn.workItemId !== workItem.id) {
      return sum
    }
    const direction = getTransactionDirection(txn)
    const amount = Number(txn.amount || 0)
    return direction === 'out' ? sum - amount : sum + amount
  }, 0)

  const paidAmount = Math.max(deposit + paymentsFromTransactions, 0)
  const outstanding = Math.max(totalAmount - paidAmount, 0)
  const paymentStatus = computePaymentStatus(totalAmount, paidAmount, workItem)

  return { paidAmount, outstanding, paymentStatus }
}

function computePaymentStatus(totalAmount, paidAmount, workItem = {}) {
  if (paidAmount >= totalAmount && totalAmount > 0) {
    return 'paid'
  }
  if (paidAmount > 0 && paidAmount < totalAmount) {
    return 'partial'
  }

  if (isWorkItemOverdue(workItem, paidAmount)) {
    return 'overdue'
  }
  return 'pending'
}

export const isWorkItemOverdue = (workItem, paidAmount = 0) => {
  if (!workItem?.dueDate || workItem?.status === 'closed') {
    return false
  }
  const outstanding = Number(workItem.totalAmount || 0) - Number(paidAmount || 0)
  if (outstanding <= 0) {
    return false
  }
  const dueDate = parseDate(workItem.dueDate)
  if (!dueDate) return false
  return dueDate < startOfToday()
}

export const isTransactionOverdue = (transaction) => {
  if (!transaction?.dueDate) return false
  if (Number(transaction.paidAmount || 0) >= Number(transaction.amount || 0)) {
    return false
  }
  const dueDate = parseDate(transaction.dueDate)
  if (!dueDate) return false
  return dueDate < startOfToday()
}

export const selectTotalOverdue = (transactions = [], workItems = []) => {
  const activeWorkItems = filterActive(workItems)
  const overdueTransactions = transactions.reduce((sum, txn) => {
    if (
      isTransactionOverdue(txn) &&
      (txn.type === 'income' || txn.type === 'expense')
    ) {
      return sum + (Number(txn.amount) - Number(txn.paidAmount || 0))
    }
    return sum
  }, 0)

  const overdueWorkItems = activeWorkItems.reduce((sum, workItem) => {
    const { paidAmount } = getWorkItemPaymentSummary(workItem, transactions)
    if (isWorkItemOverdue(workItem, paidAmount)) {
      return sum + Math.max(Number(workItem.totalAmount) - paidAmount, 0)
    }
    return sum
  }, 0)

  return overdueTransactions + overdueWorkItems
}

export const isPartyOverdue = (partyId, transactions = [], workItems = []) => {
  if (!partyId) return false
  const activeWorkItems = filterActive(workItems)

  const hasOverdueTransactions = transactions.some(
    (txn) => txn.partyId === partyId && isTransactionOverdue(txn),
  )

  if (hasOverdueTransactions) {
    return true
  }

  return activeWorkItems.some((workItem) => {
    if (workItem.partyId !== partyId) {
      return false
    }
    const { paidAmount } = getWorkItemPaymentSummary(workItem, transactions)
    return isWorkItemOverdue(workItem, paidAmount)
  })
}
