import { APP_VERSION, DATA_VERSION, TEMPLATE_TYPES } from './constants'
import { generateId } from '@/utils/ids'
import { nowISO } from '@/utils/date'

const createDefaultAccounts = () => {
  return [
    {
      id: generateId(),
      name: 'Cash',
      type: 'cash',
      initialBalance: 0,
      createdAt: nowISO(),
      updatedAt: nowISO(),
    },
    {
      id: generateId(),
      name: 'MoMo',
      type: 'momo',
      initialBalance: 0,
      createdAt: nowISO(),
      updatedAt: nowISO(),
    },
  ]
}

const createDefaultCategories = () => {
  const income = ['Sales', 'Services', 'Deposits']
  const expenses = ['Rent', 'Supplies', 'Salaries', 'Transport']

  return [
    ...income.map((name) => ({
      id: generateId(),
      name,
      type: 'income',
      createdAt: nowISO(),
      updatedAt: nowISO(),
    })),
    ...expenses.map((name) => ({
      id: generateId(),
      name,
      type: 'expense',
      createdAt: nowISO(),
      updatedAt: nowISO(),
    })),
  ]
}

export const createInitialState = () => ({
  metadata: {
    dataVersion: DATA_VERSION,
    lastSavedAt: null,
    lastHydratedAt: null,
  },
  transactions: [],
  parties: [],
  workItems: [],
  products: [],
  stockMoves: [],
  accounts: createDefaultAccounts(),
  categories: createDefaultCategories(),
  settings: {
    businessName: 'SmallBiz Ledger',
    templateType: TEMPLATE_TYPES.trader,
    currency: 'GHS',
    inventoryEnabled: true,
    workItemCounter: 1,
    appVersion: APP_VERSION,
    onboardingComplete: false,
    lastDemoLoadedAt: null,
    security: {
      appLockEnabled: false,
      appLockPinHash: null,
      appLockSalt: null,
      autoLockMinutes: 2,
      encryptionEnabled: false,
      exportsEncryptedByDefault: true,
      privacyAcknowledgedAt: null,
    },
    createdAt: nowISO(),
    updatedAt: nowISO(),
  },
})

export const initialState = createInitialState()
