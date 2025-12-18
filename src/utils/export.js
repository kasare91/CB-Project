import { formatDate, formatDateInput } from '@/utils/date'
import {
  selectPartyReceivable,
  selectPartyPayable,
  isPartyOverdue,
  getWorkItemPaymentSummary,
} from '@/app/selectors'
import { encryptBackupPayload } from '@/utils/security'

const toCSV = (rows = []) => {
  if (!rows.length) return ''
  const headers = Object.keys(rows[0])
  const csvRows = [headers.join(',')]
  rows.forEach((row) => {
    const values = headers.map((header) => JSON.stringify(row[header] ?? ''))
    csvRows.push(values.join(','))
  })
  return csvRows.join('\n')
}

const downloadFile = (content, filename, type = 'text/csv') => {
  const blob = new Blob([content], { type })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  anchor.click()
  URL.revokeObjectURL(url)
}

export const exportTransactionsCSV = (transactions = [], categories = [], parties = [], accounts = []) => {
  const categoryMap = mapById(categories)
  const partyMap = mapById(parties)
  const accountMap = mapById(accounts)
  const rows = transactions.map((txn) => ({
    Date: formatDate(txn.date),
    Type: txn.type,
    Description: txn.description || '',
    Category: categoryMap[txn.categoryId]?.name || '',
    Party: partyMap[txn.partyId]?.name || '',
    Account: formatAccountLabel(txn, accountMap),
    Amount: roundCurrency(txn.amount),
    Notes: txn.notes || '',
  }))
  downloadFile(toCSV(rows), 'transactions.csv')
}

export const exportPartiesCSV = (parties = [], transactions = [], workItems = []) => {
  const rows = parties.map((party) => {
    const receivable = selectPartyReceivable(party.id, transactions, workItems)
    const payable = selectPartyPayable(party.id, transactions)
    const balance = roundCurrency(receivable - payable)
    const overdue = isPartyOverdue(party.id, transactions, workItems) ? 'Yes' : 'No'
    return {
      Name: party.name,
      Type: formatPartyType(party.type),
      Phone: party.phone || '',
      Email: party.email || '',
      Balance: balance,
      Overdue: overdue,
    }
  })
  downloadFile(toCSV(rows), 'parties.csv')
}

export const exportWorkItemsCSV = (workItems = [], parties = [], transactions = []) => {
  const partyMap = mapById(parties)
  const rows = workItems.map((item) => {
    const summary = getWorkItemPaymentSummary(item, transactions)
    return {
      ID: item.number || item.id,
      Party: partyMap[item.partyId]?.name || '',
      Description: item.description || '',
      Status: item.status || '',
      'Payment Status': summary.paymentStatus,
      Total: roundCurrency(item.totalAmount),
      Paid: roundCurrency(summary.paidAmount),
      Outstanding: roundCurrency(summary.outstanding),
      'Due Date': formatDate(item.dueDate),
      Created: formatDate(item.createdAt),
    }
  })
  downloadFile(toCSV(rows), 'work_items.csv')
}

export const exportInventoryCSV = (
  products = [],
  stockMoves = [],
  categories = [],
  parties = [],
) => {
  const categoryMap = mapById(categories)
  const rows = products.map((product) => {
    const stock = Number(product.currentStock || 0)
    const cost = Number(product.costPrice || 0)
    const selling = Number(product.sellingPrice || 0)
    return {
      Name: product.name,
      SKU: product.sku || '',
      Category: categoryMap[product.categoryId]?.name || '',
      Stock: stock,
      Cost: roundCurrency(cost),
      Selling: roundCurrency(selling),
      Value: roundCurrency(stock * cost),
    }
  })
  downloadFile(toCSV(rows), 'products.csv')

  const productMap = mapById(products)
  const partyMap = mapById(parties)
  const moves = stockMoves.map((move) => ({
    Product: productMap[move.productId]?.name || '',
    Type: move.type,
    Reason: move.reason || '',
    Quantity: Number(move.quantity || 0),
    Date: formatDate(move.date),
    Supplier: partyMap[move.partyId]?.name || '',
    Notes: move.notes || '',
  }))
  if (moves.length) {
    downloadFile(toCSV(moves), 'stock_moves.csv')
  }
}

export const exportFullBackupJSON = async (
  state,
  options = { encrypt: false, passphrase: '' },
) => {
  const timestamp = new Date()
  const payload = {
    metadata: {
      exportedAt: timestamp.toISOString(),
      appVersion: state.settings?.appVersion || null,
      dataVersion: state.metadata?.dataVersion || null,
    },
    data: state,
  }
  const filename = `mbcash-backup-${formatDateInput(timestamp).replace(/-/g, '')}.json`
  if (options.encrypt) {
    const encrypted = await encryptBackupPayload(payload, options.passphrase, options.iterations)
    downloadFile(JSON.stringify(encrypted, null, 2), `${filename.replace('.json', '')}-enc.json`, 'application/json')
    return
  }
  downloadFile(JSON.stringify(payload, null, 2), filename, 'application/json')
}

const mapById = (items = []) => {
  return items.reduce((acc, item) => {
    acc[item.id] = item
    return acc
  }, {})
}

const formatAccountLabel = (transaction, accountMap) => {
  if (transaction.type === 'transfer') {
    const from = accountMap[transaction.fromAccountId]?.name || ''
    const to = accountMap[transaction.toAccountId]?.name || ''
    if (from || to) {
      return [from, to].filter(Boolean).join(' -> ')
    }
    return 'Transfer'
  }
  return accountMap[transaction.accountId]?.name || ''
}

const roundCurrency = (value) => {
  const amount = Number(value || 0)
  return Math.round(amount * 100) / 100
}

const formatPartyType = (type) => {
  if (!type) return ''
  if (type === 'both') {
    return 'Both'
  }
  return type.charAt(0).toUpperCase() + type.slice(1)
}
