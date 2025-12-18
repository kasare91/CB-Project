# MB Cash - Build TODO

## Milestone 1: Scaffold + Core Setup
- [x] Create Vite + React project, install Tailwind CSS
- [x] Set up folder structure (components, pages, context, hooks, utils)
- [x] Create React Router with all routes (Dashboard, Transactions, Parties, WorkItems, Inventory, Reports, Settings)
- [x] Create AppContext with useReducer (state: transactions, parties, workItems, products, stockMoves, accounts, categories, settings)
- [x] Create useLocalStorage hook (load on mount, save on dispatch, debounced 500ms)
- [x] Create Layout component (Sidebar desktop, Bottom nav mobile)
- [x] Create basic page shells (empty, just headings)
- [x] Manual test: App loads, can navigate, localStorage persists

## Milestone 2: Accounts, Categories, Settings
- [x] Create default accounts (Cash, MoMo) and categories on first launch
- [x] Build Settings page (Business Name, Template Type, Accounts CRUD, Categories CRUD, Data Management placeholders)
- [x] Create utils/currency.js (formatCurrency helper)
- [x] Create utils/date.js (formatDate, isOverdue helpers)
- [x] Create utils/ids.js (UUID generator)
- [x] Manual test: Settings page works, defaults created, persistence works

## Milestone 3: Transactions (Money In/Out/Transfer)
- [x] Build Transactions page (filter bar, list, FAB button)
- [x] Create TransactionModal (type picker, forms for In/Out/Transfer, validation)
- [x] Create TransactionDetailModal (view, edit, delete)
- [x] Implement reducer actions (ADD, UPDATE, DELETE, handle transfers as 2 linked transactions)
- [x] Implement client-side filters (date, type, category, party, account, search)
- [x] Create TransactionList component (reusable)
- [x] Manual test: CRUD works, filters work, transfers create 2 linked, color coding correct

## Milestone 4: Parties (Customers/Suppliers) with Balance
- [ ] Build Parties page (tabs, filters, list, FAB button)
- [ ] Create PartyModal (form with Name, Type, Phone, Email, Notes)
- [ ] Build Party Detail page (header, balance summary, tabs for Transactions/WorkItems, FAB for payment)
- [ ] Implement balance computation (utils/balances.js: computePartyReceivable, computePartyPayable, isPartyOverdue)
- [ ] Implement reducer actions (ADD, UPDATE, DELETE with validation)
- [ ] Create PaymentModal (for part-payment to Party)
- [ ] Manual test: Party CRUD works, balance computes correctly, overdue badge shows, payment reduces balance

## Milestone 5: Work Items (Orders/Jobs) with Part-Payments
- [ ] Build Work Items page (filters, list, FAB button)
- [ ] Create WorkItemModal (form with Party, Description, Amount, Deposit, Due Date, Notes, Attachments)
- [ ] Build WorkItem Detail page (header, info, status action buttons, payment section, payment history)
- [ ] Implement WorkItem computation (utils/workItems.js: computePaidAmount, computeOutstanding, computePaymentStatus, isWorkItemOverdue)
- [ ] Implement reducer actions (ADD, UPDATE, DELETE, UPDATE_STATUS)
- [ ] Create PaymentModal variant for WorkItem
- [ ] Generate WorkItem number (auto-increment, format ORD-001/JOB-042/SALE-123)
- [ ] Manual test: WorkItem CRUD works, deposit creates payment, status transitions work, payment updates paidAmount, overdue logic correct

## Milestone 6: Inventory (Products + Stock Moves) - Trader Only
- [ ] Build Inventory page (tabs: Products, Stock Movements, filters, lists, FAB buttons)
- [ ] Create ProductModal (form with Name, SKU, Category, Cost, Selling, Reorder Level, Initial Stock)
- [ ] Build Product Detail page (header, info, stock movement history, action buttons)
- [ ] Create StockInModal (form with Date, Qty, Cost, Supplier, Paid toggle)
- [ ] Create StockOutModal (form with Date, Qty, Reason, WorkItem, Notes)
- [ ] Create AdjustmentModal (form with Date, Qty, Reason, Notes)
- [ ] Implement reducer actions (ADD/UPDATE/DELETE Product, ADD/DELETE StockMove, update Product.currentStock)
- [ ] Manual test: Product CRUD works, stock moves update currentStock, low stock badge shows, transactions created if paid

## Milestone 7: Dashboard (Summary + Overdue + Quick Add)
- [ ] Build Dashboard page (top metrics cards, quick action buttons, overdue alerts, recent transactions)
- [ ] Create utils/dashboard.js (computeTodayMoneyIn, computeTodayMoneyOut, computeTotalOverdue, getOverdueAlerts)
- [ ] Make metrics cards clickable (navigate to filtered lists)
- [ ] Manual test: Metrics update in real-time, overdue alerts show top 5, recent transactions show last 10, quick actions work

## Milestone 8: Reports (Summary + Export CSV)
- [ ] Build Reports page (date range selector, summary cards, breakdown sections, export buttons)
- [ ] Create utils/reports.js (filterByDateRange, computeIncomeByCategory, computeExpensesByCategory, computeTopCustomers, computeTopProducts, computeAccountBalances)
- [ ] Create utils/export.js (exportTransactionsCSV, exportPartiesCSV, exportWorkItemsCSV, exportInventoryCSV, exportFullBackupJSON)
- [ ] Manual test: Reports compute correctly, date range filters work, CSV exports download correct files, JSON backup downloads

## Milestone 9: Import/Restore Backup + Clear Data
- [ ] Build Import/Restore section in Settings (file picker, validation, merge/replace modal)
- [ ] Build Clear All Data section in Settings (double confirmation modal)
- [ ] Create utils/import.js (validateBackupJSON, mergeBackup, replaceBackup)
- [ ] Create utils/migrations.js (placeholder for future migrations)
- [ ] Manual test: Import validates JSON, merge mode works, replace mode works, clear all wipes data

## Milestone 10: Attachments (Receipt Images)
- [ ] Add file upload to TransactionModal and WorkItemModal (max 5MB, max 3 files, JPEG/PNG)
- [ ] Display attachments in detail views (thumbnail grid, clickable to full size)
- [ ] Add warning text about cache clearing
- [ ] Revoke objectURLs on delete
- [ ] Create utils/attachments.js (createAttachment, revokeAttachments)
- [ ] Manual test: Upload works, thumbnails show, full size opens, delete revokes URLs, warning visible

## Milestone 11: Polish (Responsive, Accessibility, UX)
- [ ] Test responsive design on mobile, tablet, desktop (navigation, modals, lists)
- [ ] Add accessibility (aria-label, keyboard nav, focus styles, contrast check, screen reader test)
- [ ] Add loading states (initial load spinner, skeleton loaders)
- [ ] Add empty states to all lists (icon + message + CTA)
- [ ] Add error states (form validation, toasts, error boundaries)
- [ ] Optimize performance (virtualize long lists, debounce search, memoize computations)
- [ ] Add UX polish (transitions, hover states, button loading states, success toasts)
- [ ] Manual test: Full responsive test, accessibility test, performance test

## Milestone 12: PWA (Optional - Only if Easy)
- [ ] Install and configure vite-plugin-pwa
- [ ] Create public/manifest.json (app name, icons, theme color)
- [ ] Test PWA (build, preview, check Lighthouse, test offline, test Add to Home Screen)
- [ ] Manual test: Service worker registers, offline works, install prompt shows, Lighthouse score > 90

## Milestone 13: Security 
 - [ ] Implement App Lock (PIN + auto-lock on inactivity + lock on tab switch)

 - [ ] Add optional encryption toggle (AES-GCM) OR defer with documented limitation

 - [ ] Implement Import/Restore validation + pre-import summary + rollback snapshot

 - [ ] Implement audit fields (createdAt/updatedAt) and soft delete rules

 - [ ] Block deletion of referenced records (parties/work items/products)

 - [ ] Enforce XSS-safe rendering (ban dangerouslySetInnerHTML/eval)

 - [ ] Add Settings > Privacy screen (local-only storage + export warning)





## Final Code Review
- [ ] Run full Code Review Checklist (data integrity, edge cases, performance, accessibility, UI consistency, code quality, testing)
- [ ] Fix any issues found
- [ ] Write README.md (project overview, setup instructions, features, tech stack)
- [ ] Deploy preview (Vercel/Netlify) and share for user testing

---

**End of TODO.md**
