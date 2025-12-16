import { APP_VERSION, DATA_VERSION, TEMPLATE_TYPES } from './constants'

export const initialState = {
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
  accounts: [],
  categories: [],
  settings: {
    businessName: 'SmallBiz Ledger',
    templateType: TEMPLATE_TYPES.trader,
    currency: 'GHS',
    inventoryEnabled: true,
    workItemCounter: 1,
    appVersion: APP_VERSION,
    onboardingComplete: false,
    lastDemoLoadedAt: null,
  },
}
