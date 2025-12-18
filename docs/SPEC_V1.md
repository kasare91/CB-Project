SPEC v1
A) Product Requirements Document (PRD)
Target Users & Workflows
1. Trader (retail shop, market stall, general goods)
Core workflow: Buy inventory → Sell to customers (cash or credit) → Collect payments → Track profit
Key pain: Stock management, customer credit tracking, knowing what sold well
Daily tasks:
Record cash/credit sales
Add stock when buying from supplier
Collect part-payments from customers
Check who owes money (overdue)
See today's sales summary
2. Tailor (seamstress, fashion designer)
Core workflow: Customer places order (with deposit) → Work in progress → Deliver & collect balance → Close order
Key pain: Tracking orders, measurements, deposits, balances, delivery dates
Daily tasks:
Create new order (record deposit)
Update order status (In Progress → Ready → Delivered)
Collect final payment
See overdue orders
Check material expenses
3. Service Provider (carpenter, photographer, event planner, consultant)
Core workflow: Accept job → Quote & deposit → Work → Deliver → Collect balance
Key pain: Job tracking, milestone payments, expenses per job, overdue invoices
Daily tasks:
Create new job/project
Record expenses (materials, transport)
Update job status
Collect payments (partial/full)
See active jobs and overdue
Screens & What Each Shows
1. Dashboard (/)
Top cards (4 metrics):
Today's Money In (₵)
Today's Money Out (₵)
Total Overdue (₵) - clickable → filters Parties with outstanding > 0 and overdue
Active Work Items (count) - clickable → filters WorkItems with status != Closed
Quick Actions (buttons):
Money In
Money Out
Transfer
New Order/Job (context: Tailor/Service)
Sale (Trader only)
Overdue Alerts (list, max 5):
Party name, amount overdue, days overdue
Click → Party detail
Recent Transactions (list, last 10):
Date, description, amount, category badge, account badge
Click → Transaction detail modal
2. Transactions (/transactions)
Filters (collapsible top bar):
Date range (default: this month)
Type (All / Money In / Money Out / Transfer / Payment)
Category (dropdown)
Party (dropdown, nullable)
Account (dropdown)
Search (free text: description)
List (table):
Date | Description | Category | Party | Account | Amount (color: green for in, red for out, blue for transfer)
Click row → Transaction detail modal
Action button (FAB): + Add Transaction (opens type picker modal)
3. Parties (/parties)
Tabs: Customers | Suppliers | All
Filters:
Search (name, phone)
Balance filter: All / Owes Me (Receivable > 0) / I Owe (Payable > 0) / Overdue
List (cards or table):
Name | Phone | Balance (color: green if they owe you, red if you owe them, grey if zero) | Overdue badge
Click → Party detail
Action button: + Add Party
4. Party Detail (/parties/:id)
Header:
Name, Phone, Email (if any), Notes
Edit button
Delete button (with confirmation, only if no transactions/work items)
Balance summary:
Total Receivable (customer owes you) or Payable (you owe supplier)
Overdue amount (if any)
Tabs:
Transactions (all transactions linked to this party, sorted newest first)
Work Items (all orders/jobs for this party, sorted newest first)
Action button: + Record Payment (if balance != 0)
5. Work Items (/work-items)
Context: Label changes based on template:
Tailor: "Orders"
Service: "Jobs"
Trader: "Sales Orders" (if inventory module enabled)
Filters:
Status: All / New / In Progress / Ready / Delivered / Closed
Payment Status: All / Pending / Partial / Paid / Overdue
Party (dropdown)
Date range (by dueDate or createdAt)
List (cards):
ID/Number | Party name | Description | Status badge | Payment badge | Due date | Total amount | Paid | Outstanding
Click → Work Item detail
Action button: + New Order/Job
6. Work Item Detail (/work-items/:id)
Header:
Work Item #ID | Status | Payment Status
Edit button
Delete button (confirmation)
Info:
Party (clickable)
Description (multi-line)
Amount (₵)
Deposit paid (₵)
Balance outstanding (₵)
Due date (with overdue badge if applicable)
Notes (optional)
Attachments (list of images/receipts with preview thumbnails)
Status actions:
Buttons to change status: Mark In Progress / Mark Ready / Mark Delivered / Mark Closed
Payment actions:
Record Payment button → opens payment modal (links to a Transaction and updates paid amount)
Payment history (list):
All transactions linked to this work item (date, amount, account, receipt link if any)
7. Inventory (/inventory) - Trader only
Tabs: Products | Stock Movements
Products tab:
Filters: Category, Search (name/SKU), Stock status (All / In Stock / Low Stock / Out of Stock)
List (table):
Name | SKU | Category | Current Stock (qty) | Cost Price | Selling Price | Stock Value (cost × qty)
Click → Product detail
Action button: + Add Product
Stock Movements tab:
Filters: Date range, Type (All / Stock In / Stock Out / Adjustment), Product
List (table):
Date | Product | Type | Qty | Account (if Stock In = expense) | Notes
Click → StockMove detail modal
8. Product Detail (/inventory/products/:id) - Trader only
Header: Name, SKU, Category
Info:
Current Stock (qty)
Cost Price (₵)
Selling Price (₵)
Reorder Level (qty, optional)
Stock Value (cost × qty)
Edit button, Delete button (only if no stock moves or stock = 0)
Stock Movement History (list, newest first)
Action buttons:
Stock In (purchase)
Stock Out (sale/wastage)
Adjust Stock (correction)
9. Reports (/reports)
Date range selector (default: this month)
Summary cards:
Total Money In (₵)
Total Money Out (₵)
Net Profit (₵) [Money In - Money Out]
Outstanding Receivables (₵)
Outstanding Payables (₵)
Breakdown sections (collapsible):
Income by Category (bar chart or table: category, amount, %)
Expenses by Category (bar chart or table)
Top Customers (by revenue)
Top Products Sold (Trader only, by qty or revenue)
Account Balances (Cash, MoMo, Bank accounts - derived from transactions)
Export buttons:
Export Transactions CSV
Export Parties CSV
Export Work Items CSV
Export Inventory CSV (Trader only)
Export Full Backup JSON
10. Settings (/settings)
Business Info:
Business Name (editable)
Template Type (Trader / Tailor / Service) - set once, show warning if changing (data may not fit)
Currency (fixed to GHS ₵, display only)
Categories:
Income Categories (editable list, e.g., Sales, Services, Deposits)
Expense Categories (editable list, e.g., Rent, Supplies, Salaries, Transport)
Accounts:
List of accounts (Cash, MoMo, Bank 1, Bank 2...)
Add/Edit/Delete (cannot delete if transactions exist)
Data Management:
Export Full Backup (JSON download)
Import/Restore Backup (JSON upload, with confirmation warning: will merge or replace)
Clear All Data (button with double confirmation)
App Info:
Version number
Link to simple Help/Guide (could be modal or external)
Key User Journeys
Journey 1: Credit sale → part payment → settle (Trader)
Trader sells goods to customer on credit (no stock module yet, just records transaction)
Dashboard → + Money In
Select Party (Customer), Category = "Sales", Account = (leave null or "Pending"), Amount = ₵500, Mark as "Unpaid/Credit"
Alternate: If using WorkItem for sales, + New Sale → Party, Amount, Due date → Creates WorkItem + no transaction yet (transaction recorded on payment)
Customer pays ₵200 deposit
Party detail → + Record Payment → Amount ₵200, Account = Cash, Date = today
System creates Transaction (type: Payment, links to Party, reduces outstanding)
Customer pays remaining ₵300
Party detail → + Record Payment → ₵300, Account = MoMo
Outstanding = 0, payment status = Paid
Journey 2: Tailor order deposit → deliver → close
Customer places order
Dashboard → + New Order
Select Party (or create new), Description = "Kaftan dress", Amount = ₵400, Deposit = ₵150, Due date = next week
System creates WorkItem (status = New, payment status = Partial), creates Transaction (Money In, ₵150, Account = Cash)
Tailor updates status as work progresses
Work Item detail → Mark In Progress (status changes)
Later → Mark Ready (status changes)
Customer picks up, pays balance
Work Item detail → Mark Delivered
Record Payment → ₵250 (balance), Account = MoMo
Payment status → Paid
Close the order
Work Item detail → Mark Closed (status = Closed, archived from active list)
Journey 3: Supplier credit purchase → pay later (Trader buying inventory)
Trader buys stock on credit from supplier
Option A: Transactions → + Money Out (Expense), Party = Supplier, Category = "Inventory Purchase", Account = null (unpaid), Amount = ₵1,000
Option B: If using Inventory module: Product detail → + Stock In → Qty, Cost, Supplier = Party, Paid = No (creates StockMove + unpaid Transaction)
Supplier now shows Payable = ₵1,000
Trader pays supplier ₵600
Party detail (Supplier) → + Record Payment → ₵600, Account = Cash
Payable reduces to ₵400
Trader pays remaining ₵400
Party detail → + Record Payment → ₵400, Account = Bank
Payable = 0
Journey 4: Transfer cash → bank
Trader takes cash from shop to deposit in bank
Dashboard → + Transfer
From Account = Cash, To Account = Bank, Amount = ₵2,000, Date = today
System creates 2 linked Transactions: Money Out (Cash, -₵2,000) and Money In (Bank, +₵2,000), both type = Transfer
Acceptance Criteria per Feature
AC-001: Transactions (Money In / Money Out / Transfer)
User can create Money In transaction with: Date, Description, Category, Party (optional), Account, Amount, Attachment metadata (optional)
User can create Money Out transaction with same fields
User can create Transfer with: Date, From Account, To Account, Amount, Description
Transfer creates exactly 2 linked transactions (one debit, one credit) with same transferId
All amounts are stored as positive numbers; sign derived from type
Transaction list can be filtered by date range, type, category, party, account
Transaction list shows correct color coding (green/red/blue)
Editing a transaction updates derived balances immediately
Deleting a transaction shows confirmation and updates balances
Cannot delete a transaction if it is linked to a WorkItem payment (show error)
AC-002: Parties (Customers + Suppliers) with balances
User can create Party with: Name (required), Type (Customer/Supplier/Both), Phone, Email, Notes
Party list can be filtered by type, search (name/phone), balance status (owes me, I owe, overdue)
Party detail shows computed balance:
Customer: Sum of (unpaid Money In transactions + WorkItem outstanding) = Receivable (you are owed)
Supplier: Sum of (unpaid Money Out transactions) = Payable (you owe them)
Party balance is color-coded: green if Receivable > 0, red if Payable > 0, grey if zero
Overdue flag shows if (Receivable > 0 OR WorkItem outstanding > 0) AND (any linked WorkItem dueDate < today OR any unpaid transaction dueDate < today)
Party detail tabs (Transactions, Work Items) show all linked records sorted newest first
Cannot delete Party if any transactions or work items reference it (show error)
AC-003: Part-payments, due dates, overdue flags
User can set a dueDate on WorkItem (optional, date picker)
User can set a dueDate on unpaid Transactions (optional)
WorkItem shows "Overdue" badge if: dueDate < today AND outstanding > 0 AND status != Closed
Party shows "Overdue" badge if any linked WorkItem or unpaid Transaction is overdue
Dashboard "Total Overdue" sums all overdue outstanding amounts from WorkItems and unpaid Transactions
Recording a payment reduces outstanding and clears overdue if outstanding reaches 0
AC-004: Work Items (unifying object for Orders/Jobs/Sales)
User can create WorkItem with: Party (required), Description, Total Amount, Deposit (default 0), Due Date (optional), Status (default New), Notes, Attachments metadata
WorkItem payment status auto-computed:
Paid = (paidAmount >= totalAmount)
Partial = (paidAmount > 0 AND paidAmount < totalAmount)
Pending = (paidAmount = 0)
Overdue = (outstanding > 0 AND dueDate < today AND status != Closed)
Outstanding = totalAmount - paidAmount
paidAmount = deposit + sum of all linked Payment transactions
User can update status via buttons: New → In Progress → Ready → Delivered → Closed (transitions can skip steps)
User can record payment from WorkItem detail → creates Payment transaction, links to WorkItem, updates paidAmount
WorkItem list can be filtered by status, payment status, party, date range
Deleting WorkItem shows confirmation; if payments exist, show warning and unlink (or prevent deletion)
AC-005: Inventory module for Traders
User can enable/disable Inventory module in Settings (default: enabled for Trader template, hidden for others)
User can create Product with: Name, SKU (optional), Category, Cost Price, Selling Price, Reorder Level (optional), Current Stock (default 0)
Stock movements:
Stock In (purchase): User enters Qty, Cost (updates cost price if different), Supplier (Party, optional), Account (expense transaction if paid), Paid (Yes/No)
If Paid = Yes, creates Money Out transaction (Category = Inventory Purchase, Party = Supplier, Account selected)
If Paid = No, creates unpaid Money Out transaction (Account = null, links to Supplier for Payable tracking)
Increases Product.currentStock by Qty
Stock Out (sale/wastage): User enters Qty, Reason (Sale/Wastage/Other), WorkItem (if sale, links to WorkItem or creates one), Notes
Decreases Product.currentStock by Qty
If reason = Sale and WorkItem linked, no separate transaction (payment recorded via WorkItem)
Adjustment: User enters Qty (positive or negative), Reason, Notes
Adjusts Product.currentStock directly (for corrections, damage, theft)
Product detail shows current stock, stock value (cost × qty), movement history
Product list shows low stock badge if currentStock <= reorderLevel (and reorderLevel > 0)
Cannot delete Product if stock movements exist or currentStock > 0 (show error)
AC-006: Dashboard summary + overdue + quick add
Dashboard top cards refresh on every visit (compute from transactions/work items):
Today's Money In = sum of Money In transactions where date = today
Today's Money Out = sum of Money Out transactions where date = today
Total Overdue = sum of outstanding from overdue WorkItems + unpaid overdue Transactions
Active Work Items = count of WorkItems where status != Closed
Clicking "Total Overdue" navigates to Parties list filtered by Overdue
Clicking "Active Work Items" navigates to Work Items list filtered by status != Closed
Overdue Alerts list shows top 5 parties/work items with overdue (sorted by days overdue DESC)
Recent Transactions list shows last 10 transactions (sorted by date DESC, then createdAt DESC)
Quick Action buttons open appropriate modals/forms with minimal fields (defaults applied)
AC-007: Reports (month summary + export CSV)
User selects date range (default: current month, first day to last day)
Summary cards compute from filtered transactions/work items:
Total Money In, Money Out, Net Profit
Outstanding Receivables (sum from all Customers), Payables (sum from all Suppliers)
Breakdown sections show category totals (sum amount group by category)
Top Customers = Parties sorted by total Money In DESC (limit 10)
Top Products (Trader only) = Products sorted by total Stock Out (reason=Sale) qty or revenue DESC (limit 10)
Account Balances = derived balance per account:
Account balance = sum of (Money In transactions to account) - sum of (Money Out transactions from account) + transfers in - transfers out
Export buttons download CSV files:
Transactions CSV: columns = Date, Type, Description, Category, Party, Account, Amount, Notes
Parties CSV: columns = Name, Type, Phone, Email, Balance, Overdue
Work Items CSV: columns = ID, Party, Description, Status, Payment Status, Total Amount, Paid, Outstanding, Due Date, Created Date
Inventory CSV (Trader): columns = Product Name, SKU, Category, Current Stock, Cost Price, Selling Price, Stock Value
Full Backup JSON: single JSON file with all data (transactions, parties, workItems, products, stockMoves, accounts, categories, settings, metadata with version)
AC-008: Attachments (receipt image metadata)
User can attach image (JPEG/PNG) when creating/editing Transaction or WorkItem
System stores metadata only: {id, fileName, fileSize, fileType, objectURL (created via URL.createObjectURL), uploadedAt}
Display thumbnail preview in detail view (clickable to view full size in modal or new tab)
Show warning in UI: "Images are stored in browser memory and may be lost if cache is cleared. For critical receipts, keep physical or cloud backup."
Deleting a Transaction/WorkItem also revokes objectURLs (cleanup) and removes attachment metadata
No backend upload; files stay in browser memory (LocalStorage stores metadata, actual file in IndexedDB if needed, or just objectURL reference)
AC-009: Offline-first, backup/export, restore/import
All data persists to LocalStorage on every state change (debounced 500ms)
LocalStorage key = mbcash_v1 (versioned)
Export Full Backup downloads JSON file: mbcash-backup-YYYYMMDD.json
Import/Restore:
User uploads JSON file
System validates structure and version
If version < current, runs migration functions (placeholder for future)
User chooses: Merge (append new records, skip duplicates by ID) or Replace (clear all, load backup)
Confirmation modal warns: "This will modify your data. Ensure you have a backup."
After import, full page reload to refresh state
Clear All Data button (Settings) shows double confirmation modal, then wipes LocalStorage and reloads
AC-010: Audit fields (createdAt, updatedAt)
Every entity (Transaction, Party, WorkItem, Product, StockMove, Account, Category) has:
id (UUID v4)
createdAt (ISO timestamp)
updatedAt (ISO timestamp, updates on edit)
Display createdAt in detail views (small grey text)
Display updatedAt if != createdAt (e.g., "Edited 2 days ago")
B) Data Model (Plain JS Objects)
Entities
1. Account

{
  id: "uuid-v4",
  name: "Cash", // or "MoMo", "Bank - GCB", etc.
  type: "cash" | "momo" | "bank",
  initialBalance: 0, // optional, for starting balance (recorded as initial transaction)
  createdAt: "ISO timestamp",
  updatedAt: "ISO timestamp"
}
Derived balance: Sum of all transactions for this account (Money In - Money Out + transfers in - transfers out)
2. Category

{
  id: "uuid-v4",
  name: "Sales", // or "Rent", "Supplies", etc.
  type: "income" | "expense",
  createdAt: "ISO timestamp",
  updatedAt: "ISO timestamp"
}
3. Party

{
  id: "uuid-v4",
  name: "John Doe", // required
  type: "customer" | "supplier" | "both",
  phone: "+233...", // optional
  email: "...", // optional
  notes: "", // optional
  createdAt: "ISO timestamp",
  updatedAt: "ISO timestamp"
}
Derived balance (Receivable/Payable):
Receivable (customer owes you) = Sum of:
Unpaid Money In transactions (where transaction.partyId = party.id AND transaction.paidAmount < transaction.amount)
WorkItem outstanding (where workItem.partyId = party.id AND workItem.outstanding > 0)
Payable (you owe supplier) = Sum of:
Unpaid Money Out transactions (where transaction.partyId = party.id AND transaction.paidAmount < transaction.amount)
Overdue:
If (Receivable > 0 OR Payable > 0) AND (any linked WorkItem is overdue OR any unpaid transaction is overdue)
4. Transaction

{
  id: "uuid-v4",
  date: "YYYY-MM-DD", // required
  type: "income" | "expense" | "transfer" | "payment",
  description: "Sale of goods", // required
  amount: 500.00, // required, always positive
  categoryId: "uuid", // optional for transfers/payments, required for income/expense
  partyId: "uuid", // optional (null if cash sale, required if credit or payment to party)
  accountId: "uuid", // required for income/expense/payment, null for unpaid transactions
  
  // For transfers only:
  transferId: "uuid", // links the 2 transfer transactions (same ID for both)
  fromAccountId: "uuid", // source account
  toAccountId: "uuid", // destination account
  
  // For payments (part-payment tracking):
  workItemId: "uuid", // optional, if payment is for a WorkItem
  
  // For credit tracking:
  paidAmount: 500.00, // amount paid so far (default = amount if accountId set, else 0)
  dueDate: "YYYY-MM-DD", // optional, for credit transactions
  
  // Attachments:
  attachments: [ // array of attachment metadata
    {
      id: "uuid",
      fileName: "receipt.jpg",
      fileSize: 123456,
      fileType: "image/jpeg",
      objectURL: "blob:...", // URL.createObjectURL result
      uploadedAt: "ISO timestamp"
    }
  ],
  
  notes: "", // optional
  createdAt: "ISO timestamp",
  updatedAt: "ISO timestamp"
}
Rules:
type = "income": Money In, amount > 0, requires categoryId, accountId (or null if unpaid)
type = "expense": Money Out, amount > 0, requires categoryId, accountId (or null if unpaid)
type = "transfer": Creates 2 transactions with same transferId (one expense from fromAccountId, one income to toAccountId, same amount, no category)
type = "payment": Payment to Party or for WorkItem, reduces outstanding, requires accountId, partyId or workItemId
paidAmount defaults to amount if accountId is set (paid in full), else 0 (unpaid/credit)
Overdue if dueDate < today AND paidAmount < amount
5. WorkItem (Order/Job/Sale)

{
  id: "uuid-v4",
  number: "ORD-001", // auto-generated, unique, human-readable (e.g., ORD-001, JOB-042)
  partyId: "uuid", // required (Customer)
  description: "Kaftan dress for wedding", // required
  totalAmount: 400.00, // required
  deposit: 150.00, // optional, default 0
  status: "new" | "in_progress" | "ready" | "delivered" | "closed", // default "new"
  dueDate: "YYYY-MM-DD", // optional
  notes: "", // optional
  
  attachments: [ // same structure as Transaction attachments
    { id, fileName, fileSize, fileType, objectURL, uploadedAt }
  ],
  
  createdAt: "ISO timestamp",
  updatedAt: "ISO timestamp"
}
Derived fields:
paidAmount = deposit + sum of all Payment transactions where transaction.workItemId = workItem.id
outstanding = totalAmount - paidAmount
paymentStatus:
"paid" if paidAmount >= totalAmount
"partial" if paidAmount > 0 AND paidAmount < totalAmount
"pending" if paidAmount = 0
"overdue" if outstanding > 0 AND dueDate < today AND status != "closed"
Rules:
Creating WorkItem with deposit > 0 automatically creates a Payment transaction (type = "payment", amount = deposit, workItemId = workItem.id, accountId = selected account)
Recording payment from WorkItem detail creates a Payment transaction linked to workItemId
Closing WorkItem (status = "closed") archives it from active list but does not delete
6. Product (Trader inventory only)

{
  id: "uuid-v4",
  name: "Rice - 50kg bag", // required
  sku: "RICE-50", // optional
  categoryId: "uuid", // optional (link to Category, could be product category or general)
  costPrice: 250.00, // required
  sellingPrice: 300.00, // required
  currentStock: 20, // quantity, default 0
  reorderLevel: 5, // optional, for low stock alert
  createdAt: "ISO timestamp",
  updatedAt: "ISO timestamp"
}
Derived:
stockValue = costPrice × currentStock
lowStock = currentStock <= reorderLevel (if reorderLevel > 0)
7. StockMove (Trader inventory only)

{
  id: "uuid-v4",
  productId: "uuid", // required
  type: "in" | "out" | "adjustment",
  quantity: 10, // positive for in/adjustment increase, negative for out/adjustment decrease
  date: "YYYY-MM-DD", // required
  
  // For Stock In (purchase):
  costPrice: 250.00, // optional, updates Product.costPrice if different
  partyId: "uuid", // Supplier, optional
  transactionId: "uuid", // links to Money Out transaction if paid, null if unpaid
  
  // For Stock Out (sale/wastage):
  reason: "sale" | "wastage" | "damage" | "theft" | "other",
  workItemId: "uuid", // optional, if linked to a WorkItem sale
  
  // For Adjustment:
  adjustmentReason: "correction" | "stocktake" | "other",
  
  notes: "", // optional
  createdAt: "ISO timestamp",
  updatedAt: "ISO timestamp"
}
Rules:
type = "in": quantity > 0, increases Product.currentStock, creates expense transaction if paid
type = "out": quantity > 0 (represents decrease), decreases Product.currentStock
type = "adjustment": quantity can be +/-, directly adjusts Product.currentStock (for corrections)
Every StockMove updates Product.currentStock and Product.updatedAt immediately
Settings / App State

{
  businessName: "My Shop",
  templateType: "trader" | "tailor" | "service", // set once on first launch, changeable with warning
  currency: "GHS", // fixed
  accounts: [ /* array of Account objects */ ],
  categories: [ /* array of Category objects */ ],
  inventoryEnabled: true, // default true for trader, false for others
  appVersion: "1.0.0",
  dataVersion: 1 // for migrations
}
C) Computation Rules
1. Account Balance

// For a given accountId:
accountBalance = 
  SUM(transactions where accountId = account.id AND type = "income") - 
  SUM(transactions where accountId = account.id AND type = "expense") +
  SUM(transactions where toAccountId = account.id AND type = "transfer") -
  SUM(transactions where fromAccountId = account.id AND type = "transfer")
2. Party Balance (Receivable/Payable)

// For a Party (customer):
receivable = 
  SUM(transactions where partyId = party.id AND type = "income" AND paidAmount < amount) +
  SUM(workItems where partyId = party.id AND outstanding > 0)

// For a Party (supplier):
payable = 
  SUM(transactions where partyId = party.id AND type = "expense" AND paidAmount < amount)

// Net balance for display:
if (party.type === "customer" || party.type === "both") show receivable (green if > 0)
if (party.type === "supplier" || party.type === "both") show payable (red if > 0)
if (party.type === "both") show both receivable and payable separately
3. WorkItem Paid Amount and Outstanding

// For a given workItem:
paidAmount = workItem.deposit + SUM(transactions where workItemId = workItem.id AND type = "payment")
outstanding = workItem.totalAmount - paidAmount

// Payment status:
if (paidAmount >= totalAmount) paymentStatus = "paid"
else if (paidAmount > 0 && paidAmount < totalAmount) paymentStatus = "partial"
else if (paidAmount === 0) paymentStatus = "pending"

if (outstanding > 0 && dueDate < today && status !== "closed") paymentStatus = "overdue"
4. Overdue Logic

// For WorkItem:
isOverdue = (outstanding > 0 && dueDate && dueDate < today && status !== "closed")

// For Transaction (unpaid credit):
isOverdue = (paidAmount < amount && dueDate && dueDate < today)

// For Party:
isOverdue = (
  (receivable > 0 || payable > 0) &&
  (
    any linked WorkItem is overdue ||
    any linked unpaid Transaction is overdue
  )
)

// Dashboard Total Overdue:
totalOverdue = 
  SUM(workItems where isOverdue = true).outstanding +
  SUM(transactions where isOverdue = true AND type = "income").(amount - paidAmount) +
  SUM(transactions where isOverdue = true AND type = "expense").(amount - paidAmount)
5. Product Stock and Value

// For a Product:
currentStock = initialStock + 
  SUM(stockMoves where productId = product.id AND type = "in").quantity -
  SUM(stockMoves where productId = product.id AND type = "out").quantity +
  SUM(stockMoves where productId = product.id AND type = "adjustment").quantity

stockValue = product.costPrice * product.currentStock

lowStock = (product.reorderLevel > 0 && product.currentStock <= product.reorderLevel)
D) UI/UX Rules
1. Currency Formatting
Always display Ghana Cedi with symbol ₵ (Unicode U+20B5)
Format: ₵ 1,234.56 (space after symbol, thousands separator, 2 decimal places)
Negative amounts (for expenses/debits): - ₵ 1,234.56 (minus sign before symbol, or use red color)
JavaScript helper:

function formatCurrency(amount) {
  const formatted = Math.abs(amount).toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,');
  return `₵ ${formatted}`;
}
2. Fast Entry Patterns (Defaults and Minimal Fields)
Transaction quick add:
Default date = today
Default account = last used account (or first account if new session)
Description = optional (but encouraged with placeholder)
Paid/Unpaid toggle (default = Paid, sets accountId or null)
WorkItem quick add:
Default status = "new"
Deposit = 0 (optional)
Due date = optional (show "No due date" if empty, allow quick "+7 days" / "+14 days" buttons)
Payment recording:
Pre-fill amount = outstanding balance (user can edit)
Default account = last used
Date = today
Keyboard shortcuts (optional enhancement):
/ = global search/command palette
Ctrl+N = Quick add transaction
Esc = close modal
3. Filters & Search Requirements
Date range filter:
Quick presets: Today, This Week, This Month, Last Month, Custom (date picker)
Default = "This Month"
Dropdown filters:
Include "All" option at top
Show count of items in each filter option (e.g., "Customers (12)")
Search (free text):
Debounced 300ms
Case-insensitive
Searches across relevant fields (description, party name, product name, etc.)
Multiple filters:
Apply all active filters with AND logic
Show "Clear all filters" button if any filter is active
4. Empty States
Transactions list empty:
Icon + "No transactions yet"
CTA: "Record your first transaction"
Parties list empty:
Icon + "No customers or suppliers yet"
CTA: "Add your first customer"
Work Items list empty:
Icon + "No orders/jobs yet"
CTA: "Create your first order"
Inventory empty (Trader):
Icon + "No products in inventory"
CTA: "Add your first product"
Filtered list empty:
Icon + "No results found"
CTA: "Clear filters"
5. Error States
Form validation errors:
Inline below field (red text, small)
Required field: "This field is required"
Invalid amount: "Amount must be greater than 0"
Invalid date: "Please select a valid date"
Delete confirmation:
Modal: "Are you sure you want to delete [item]? This action cannot be undone."
Buttons: "Cancel" (secondary) | "Delete" (danger red)
Cannot delete (linked records exist):
Modal: "Cannot delete [item]. It is linked to [count] transactions/work items."
Button: "OK"
Import/restore errors:
"Invalid file format. Please upload a valid backup JSON file."
"Backup version mismatch. Please contact support."
LocalStorage quota exceeded:
"Storage limit reached. Please export and clear old data, or delete attachments."
6. Color Coding
Amounts:
Green: Money In, Receivable (customer owes you), positive balance
Red: Money Out, Payable (you owe supplier), negative balance
Blue: Transfers, neutral
Status badges (WorkItem):
New: grey
In Progress: blue
Ready: purple
Delivered: green
Closed: dark grey
Payment status badges (WorkItem):
Pending: grey
Partial: orange
Paid: green
Overdue: red
Overdue indicators:
Red badge with "Overdue" text + days overdue (e.g., "Overdue (3 days)")
7. Responsive Design (Mobile-first)
Mobile (<640px):
Stack cards vertically
Hamburger menu for navigation
FAB (Floating Action Button) for primary actions
Bottom sheet modals for forms
Tablet (640-1024px):
2-column grid for cards
Side sheet for filters
Desktop (>1024px):
3-column grid for cards
Sidebar navigation
Modal center overlays for forms
8. Loading & Performance
Initial load:
Show loading spinner while reading LocalStorage
If no data (first launch), show onboarding flow (select template, create first account)
List rendering:
Virtualize long lists (transactions, parties) if >100 items (use react-window or similar)
Paginate or lazy-load if >500 items
Debounced saves:
Save to LocalStorage 500ms after last state change (avoid thrashing)
Optimistic UI:
Update UI immediately on user action, then persist
Show success toast after save
E) Build Plan for Codex
Milestone 1: Scaffold + Core Setup
Goal: Get the app shell running with routing, layout, and LocalStorage persistence. Tasks:
Create Vite + React project, install Tailwind CSS
Set up folder structure:

src/
  components/
  pages/
  context/
  hooks/
  utils/
  App.jsx
  main.jsx
Create React Router (BrowserRouter) with routes:
/ → Dashboard
/transactions → Transactions
/parties → Parties
/parties/:id → PartyDetail
/work-items → WorkItems
/work-items/:id → WorkItemDetail
/inventory → Inventory (Products + StockMoves tabs)
/inventory/products/:id → ProductDetail
/reports → Reports
/settings → Settings
Create AppContext.jsx with useReducer for global state:
State shape: { transactions, parties, workItems, products, stockMoves, accounts, categories, settings }
Actions: ADD_TRANSACTION, UPDATE_TRANSACTION, DELETE_TRANSACTION, etc.
Create useLocalStorage hook:
Load state from localStorage.getItem('mbcash_v1') on mount
Save state to localStorage on every dispatch (debounced 500ms)
Create Layout component with navigation (Sidebar desktop, Bottom nav mobile)
Create basic page shells (empty, just headings) for all routes
Manual Test Checklist:
 App loads without errors
 Can navigate between all routes
 LocalStorage key mbcash_v1 is created
 Refreshing page persists state (test with console.log of state)
Milestone 2: Accounts, Categories, Settings
Goal: Set up foundational data (accounts, categories) and settings page. Tasks:
Create default accounts and categories on first launch:
Accounts: Cash, MoMo
Income Categories: Sales, Services, Deposits
Expense Categories: Rent, Supplies, Salaries, Transport
Build Settings page:
Form to edit Business Name
Template Type selector (Trader/Tailor/Service) with warning on change
Accounts section: list, add, edit, delete (with validation: cannot delete if transactions exist)
Categories section: list, add, edit, delete (with validation: cannot delete if transactions exist)
Data Management: Export Backup, Import Backup, Clear All Data buttons (placeholders for now)
Create utils/currency.js with formatCurrency() helper
Create utils/date.js with date formatting helpers (e.g., formatDate(date), isOverdue(date))
Create utils/ids.js with UUID generator (use crypto.randomUUID())
Manual Test Checklist:
 First launch creates default accounts and categories
 Can add/edit/delete accounts (with name, type)
 Cannot delete account if referenced (test with dummy transaction)
 Can add/edit/delete categories (with name, type income/expense)
 Business name persists after refresh
 Template type selector shows warning modal before changing
Milestone 3: Transactions (Money In/Out/Transfer)
Goal: Full transaction CRUD with filters, list, and detail modal. Tasks:
Build Transactions page:
Filter bar (date range, type, category, party, account, search)
Transaction list (table: date, description, category, party, account, amount with color coding)
FAB button: + Add Transaction (opens type picker modal)
Create TransactionModal component:
Step 1: Select type (Money In / Money Out / Transfer)
Step 2: Form based on type:
Money In/Out: Date, Description, Category, Party (optional), Account (or "Unpaid" toggle), Amount, Due Date (if unpaid), Notes, Attachments
Transfer: Date, From Account, To Account, Amount, Description
Validation: required fields, amount > 0, date valid
Submit → dispatch ADD_TRANSACTION, close modal, show success toast
Create TransactionDetailModal (click row):
Show all transaction fields
Edit button (opens TransactionModal in edit mode)
Delete button (confirmation modal)
Implement reducer actions:
ADD_TRANSACTION (if transfer, create 2 linked transactions with same transferId)
UPDATE_TRANSACTION (if transfer, update both linked transactions)
DELETE_TRANSACTION (if transfer, delete both; if linked to WorkItem, show error)
Implement filters (client-side):
Date range, type, category, party, account, search (description)
Create TransactionList component (reusable for Transactions page and Party detail tab)
Manual Test Checklist:
 Can create Money In transaction (with account)
 Can create Money Out transaction (with account)
 Can create Transfer (creates 2 linked transactions)
 Can create unpaid transaction (account = null, paidAmount = 0)
 Filters work correctly (date range, type, category, party, account, search)
 Can edit transaction (updates state and localStorage)
 Can delete transaction (confirmation modal, updates state)
 Cannot delete transaction linked to WorkItem (show error)
 Amounts display with ₵ symbol and correct color (green/red/blue)
 Transaction list sorts newest first
Milestone 4: Parties (Customers/Suppliers) with Balance
Goal: Full Party CRUD, computed balances, overdue flags. Tasks:
Build Parties page:
Tabs: Customers, Suppliers, All
Filters: search (name, phone), balance status (All / Owes Me / I Owe / Overdue)
Party list (cards: name, phone, balance with color, overdue badge)
FAB button: + Add Party
Create PartyModal component:
Form: Name (required), Type (Customer/Supplier/Both), Phone, Email, Notes
Submit → dispatch ADD_PARTY, close modal
Build Party Detail page:
Header: Name, Phone, Email, Notes, Edit/Delete buttons
Balance summary card:
If customer: Receivable (green if > 0), Overdue amount (red badge if > 0)
If supplier: Payable (red if > 0), Overdue amount (red badge if > 0)
Tabs: Transactions, Work Items
Transactions tab: reuse TransactionList filtered by partyId
Work Items tab: reuse WorkItemList (to be built in M5) filtered by partyId
FAB: + Record Payment (if balance != 0, opens PaymentModal)
Implement balance computation:
Create utils/balances.js with:
computePartyReceivable(partyId, transactions, workItems) → returns receivable amount
computePartyPayable(partyId, transactions) → returns payable amount
isPartyOverdue(partyId, transactions, workItems) → returns boolean
Implement reducer actions: ADD_PARTY, UPDATE_PARTY, DELETE_PARTY (with validation: cannot delete if transactions/work items exist)
Create PaymentModal component (for recording part-payment):
Pre-fill amount = party outstanding balance
Fields: Date (default today), Amount, Account, Notes
Submit → dispatch ADD_TRANSACTION (type = "payment", partyId = party.id), close modal
Manual Test Checklist:
 Can create Party (Customer, Supplier, Both)
 Party list filters work (tabs, search, balance status)
 Party detail shows correct balance (Receivable for customer, Payable for supplier)
 Balance color-coded correctly (green/red/grey)
 Overdue badge shows if any linked transaction or work item is overdue
 Can record payment (creates Payment transaction, reduces balance)
 Cannot delete Party if transactions or work items exist (show error)
 Can edit Party (updates state)
 Party detail tabs show linked transactions and work items (work items pending M5)
Milestone 5: Work Items (Orders/Jobs) with Part-Payments
Goal: Full WorkItem CRUD, status workflow, payment tracking, overdue logic. Tasks:
Build Work Items page:
Filters: Status, Payment Status, Party, Date range
WorkItem list (cards: ID/Number, Party, Description, Status badge, Payment badge, Due date, Total, Paid, Outstanding)
FAB button: + New Order/Job
Create WorkItemModal component:
Form: Party (required, dropdown), Description, Total Amount, Deposit (default 0), Due Date (optional, with quick "+7d"/"+14d" buttons), Notes, Attachments
If deposit > 0, show "Record deposit payment" checkbox (default checked) → creates Payment transaction on submit
Submit → dispatch ADD_WORKITEM (+ ADD_TRANSACTION if deposit > 0), close modal
Build WorkItem Detail page:
Header: WorkItem #Number, Status badge, Payment badge, Edit/Delete buttons
Info section: Party (clickable link), Description, Amount, Deposit, Balance outstanding, Due date (with overdue badge if applicable), Notes, Attachments (thumbnails)
Status action buttons (only show valid transitions):
Mark In Progress (if status = New)
Mark Ready (if status = In Progress)
Mark Delivered (if status = Ready)
Mark Closed (if status = Delivered)
Payment section:
Record Payment button (opens PaymentModal pre-filled with outstanding amount, workItemId)
Payment history list (all Payment transactions where workItemId = this, sorted newest first)
Implement WorkItem computation:
Create utils/workItems.js with:
computePaidAmount(workItemId, transactions) → deposit + sum of linked payments
computeOutstanding(workItem, paidAmount) → totalAmount - paidAmount
computePaymentStatus(workItem, paidAmount) → "paid" | "partial" | "pending" | "overdue"
isWorkItemOverdue(workItem, outstanding) → boolean
Implement reducer actions: ADD_WORKITEM, UPDATE_WORKITEM, DELETE_WORKITEM, UPDATE_WORKITEM_STATUS
Create PaymentModal variant for WorkItem:
Pre-fill amount = workItem outstanding
Fields: Date, Amount, Account, Notes
Submit → dispatch ADD_TRANSACTION (type = "payment", workItemId = workItem.id), close modal
Generate WorkItem number (auto-increment):
Format: ORD-001 (Tailor), JOB-042 (Service), SALE-123 (Trader)
Store counter in settings.workItemCounter, increment on each new WorkItem
Manual Test Checklist:
 Can create WorkItem with Party, Description, Amount, Deposit
 If deposit > 0, Payment transaction is created and linked to WorkItem
 WorkItem list shows correct Status and Payment Status badges
 WorkItem detail shows correct computed fields (paidAmount, outstanding, paymentStatus)
 Overdue badge shows if dueDate < today and outstanding > 0 and status != Closed
 Can update WorkItem status via action buttons (status transitions correctly)
 Can record payment (creates Payment transaction, updates paidAmount and paymentStatus)
 Payment history shows all linked payments
 Cannot delete WorkItem if payments exist (show warning, or allow with confirmation and unlink payments)
 WorkItem number auto-increments correctly
 WorkItem appears in Party detail Work Items tab
Milestone 6: Inventory (Products + Stock Moves) - Trader Only
Goal: Product CRUD, stock in/out/adjustment, low stock alerts. Tasks:
Build Inventory page (only visible if settings.inventoryEnabled = true):
Tabs: Products, Stock Movements
Products tab:
Filters: Category, Search (name/SKU), Stock status (All / In Stock / Low Stock / Out of Stock)
Product list (table: Name, SKU, Category, Current Stock with low stock badge, Cost Price, Selling Price, Stock Value)
FAB button: + Add Product
Stock Movements tab:
Filters: Date range, Type (All / Stock In / Stock Out / Adjustment), Product
StockMove list (table: Date, Product, Type badge, Qty, Account, Notes)
Create ProductModal component:
Form: Name (required), SKU, Category, Cost Price, Selling Price, Reorder Level, Initial Stock (default 0, only on create)
Submit → dispatch ADD_PRODUCT (+ ADD_STOCKMOVE if initialStock > 0, type = "adjustment"), close modal
Build Product Detail page:
Header: Name, SKU, Category, Edit/Delete buttons
Info section: Current Stock (with low stock badge if <= reorderLevel), Cost Price, Selling Price, Stock Value
Stock Movement History (list, newest first, same as Stock Movements tab but filtered by productId)
Action buttons:
Stock In (opens StockInModal)
Stock Out (opens StockOutModal)
Adjust Stock (opens AdjustmentModal)
Create StockInModal:
Form: Date, Qty, Cost Price (pre-filled with product.costPrice, can edit), Supplier (Party dropdown, optional), Paid (toggle, default Yes)
If Paid = Yes, show Account dropdown
Submit → dispatch ADD_STOCKMOVE (type = "in") + ADD_TRANSACTION (if paid, type = "expense", category = "Inventory Purchase"), update product.currentStock and product.costPrice, close modal
Create StockOutModal:
Form: Date, Qty, Reason (Sale/Wastage/Damage/Theft/Other), WorkItem (dropdown, optional if reason = Sale), Notes
Submit → dispatch ADD_STOCKMOVE (type = "out"), update product.currentStock, close modal
Create AdjustmentModal:
Form: Date, Qty (can be +/-), Reason, Notes
Submit → dispatch ADD_STOCKMOVE (type = "adjustment"), update product.currentStock, close modal
Implement reducer actions: ADD_PRODUCT, UPDATE_PRODUCT, DELETE_PRODUCT, ADD_STOCKMOVE, DELETE_STOCKMOVE
Update Product.currentStock on every StockMove (in reducer)
Manual Test Checklist:
 Inventory page only shows if inventoryEnabled = true (Trader template)
 Can create Product with name, cost, selling price, initial stock
 Initial stock creates Adjustment StockMove
 Product list filters work (category, search, stock status)
 Low stock badge shows if currentStock <= reorderLevel
 Can record Stock In (increases stock, creates expense transaction if paid)
 Can record Stock Out (decreases stock, can link to WorkItem)
 Can adjust stock (qty +/-, updates currentStock)
 Product detail shows correct currentStock and stockValue
 Stock Movement History shows all moves for product
 Cannot delete Product if stock > 0 or stockMoves exist (show error)
 Stock Movements tab filters work (date, type, product)
Milestone 7: Dashboard (Summary + Overdue + Quick Add)
Goal: Real-time dashboard with metrics, overdue alerts, recent transactions, quick actions. Tasks:
Build Dashboard page:
Top metrics (4 cards):
Today's Money In (compute from transactions where date = today and type = income)
Today's Money Out (compute from transactions where date = today and type = expense)
Total Overdue (compute from overdue workItems + overdue unpaid transactions)
Active Work Items (count where status != closed)
Quick Actions (button grid):
Money In → opens TransactionModal (type = income)
Money Out → opens TransactionModal (type = expense)
Transfer → opens TransactionModal (type = transfer)
New Order/Job → opens WorkItemModal (label changes: Order for Tailor, Job for Service, Sale for Trader)
Overdue Alerts (list, max 5):
Show Party name, overdue amount, days overdue
Click → navigate to Party detail
"View all" link → navigate to Parties page filtered by Overdue
Recent Transactions (list, last 10):
Date, Description, Amount (color-coded), Category badge, Account badge
Click → open TransactionDetailModal
"View all" link → navigate to Transactions page
Create utils/dashboard.js with:
computeTodayMoneyIn(transactions) → sum
computeTodayMoneyOut(transactions) → sum
computeTotalOverdue(transactions, workItems) → sum
getOverdueAlerts(parties, transactions, workItems) → array of {partyId, partyName, amount, daysOverdue}, sorted by daysOverdue DESC, limit 5
Make metrics cards clickable:
Total Overdue → navigate to Parties filtered by Overdue
Active Work Items → navigate to Work Items filtered by status != Closed
Manual Test Checklist:
 Dashboard metrics update in real-time (after adding transaction/work item, metrics refresh)
 Today's Money In shows correct sum
 Today's Money Out shows correct sum
 Total Overdue shows correct sum (workItems + unpaid transactions)
 Active Work Items count is correct
 Overdue Alerts list shows top 5 overdue parties/work items
 Clicking overdue alert navigates to Party detail
 Recent Transactions shows last 10, sorted newest first
 Clicking transaction opens detail modal
 Quick Action buttons open correct modals with defaults
 Clicking metric cards navigates to filtered lists
Milestone 8: Reports (Summary + Export CSV)
Goal: Monthly summary, category breakdowns, top customers/products, account balances, CSV exports. Tasks:
Build Reports page:
Date range selector (default: current month, presets + custom date picker)
Summary cards (5 metrics, computed from filtered transactions/workItems):
Total Money In
Total Money Out
Net Profit (Money In - Money Out)
Outstanding Receivables (sum from all Customers)
Outstanding Payables (sum from all Suppliers)
Breakdown sections (collapsible):
Income by Category (table: Category, Amount, % of total)
Expenses by Category (table: Category, Amount, % of total)
Top Customers (table: Party name, Total revenue, sorted DESC, limit 10)
Top Products Sold (Trader only, table: Product name, Qty sold, Revenue, sorted DESC, limit 10)
Account Balances (table: Account name, Balance, computed from all transactions)
Export buttons (at bottom):
Export Transactions CSV
Export Parties CSV
Export Work Items CSV
Export Inventory CSV (Trader only)
Export Full Backup JSON
Create utils/reports.js with:
filterByDateRange(items, startDate, endDate) → filtered array
computeIncomeByCategory(transactions) → array of {categoryId, categoryName, amount, percentage}
computeExpensesByCategory(transactions) → same
computeTopCustomers(parties, transactions, workItems, limit) → array of {partyId, partyName, totalRevenue}
computeTopProducts(products, stockMoves, limit) → array of {productId, productName, qtySold, revenue}
computeAccountBalances(accounts, transactions) → array of {accountId, accountName, balance}
Create utils/export.js with:
exportTransactionsCSV(transactions) → triggers download
exportPartiesCSV(parties, balances) → triggers download
exportWorkItemsCSV(workItems) → triggers download
exportInventoryCSV(products) → triggers download
exportFullBackupJSON(state) → triggers download with filename mbcash-backup-YYYYMMDD.json
Use browser Blob + URL.createObjectURL + <a download> trick
Manual Test Checklist:
 Reports page shows default date range = current month
 Date range selector works (presets + custom)
 Summary cards compute correctly from filtered data
 Income by Category shows correct totals and percentages
 Expenses by Category shows correct totals and percentages
 Top Customers shows top 10 by revenue
 Top Products (Trader) shows top 10 by qty/revenue
 Account Balances compute correctly (sum of in/out/transfers)
 Export Transactions CSV downloads correct file (columns: Date, Type, Description, Category, Party, Account, Amount, Notes)
 Export Parties CSV downloads correct file (columns: Name, Type, Phone, Email, Balance, Overdue)
 Export Work Items CSV downloads correct file (columns: ID, Party, Description, Status, Payment Status, Total, Paid, Outstanding, Due Date, Created)
 Export Inventory CSV downloads correct file (Trader only, columns: Name, SKU, Category, Stock, Cost, Selling, Value)
 Export Full Backup JSON downloads correct file with all data + metadata (version, timestamp)
Milestone 9: Import/Restore Backup + Clear Data
Goal: Allow users to restore from JSON backup, merge or replace data, clear all data. Tasks:
Build Import/Restore section in Settings page:
Import Backup button → opens file picker (accept .json)
On file select → validate JSON structure:
Check for required keys: transactions, parties, workItems, accounts, categories, settings, metadata
Check metadata.dataVersion (if < current, run migration placeholder)
Show modal: "Import mode: Merge (add new records) or Replace (clear all and restore)?"
If Merge:
For each entity array, check if ID exists in current state, skip if exists, add if new
If Replace:
Clear all state, load backup state, save to localStorage, reload page
Confirmation modal: "This will modify your data. Ensure you have a backup. Continue?"
After import, show success toast + page reload
Build Clear All Data section in Settings:
Clear All Data button (danger red)
Click → first confirmation modal: "Are you sure? All data will be deleted."
If confirmed → second confirmation modal: "This action cannot be undone. Type 'DELETE' to confirm."
If typed correctly → clear localStorage, reload page
Create utils/import.js with:
validateBackupJSON(data) → returns {valid: boolean, errors: array}
mergeBackup(currentState, backupData) → returns merged state
replaceBackup(backupData) → returns backup state
Create utils/migrations.js (placeholder for future):
migrateDataV1toV2(data) → returns migrated data (no-op for now)
Manual Test Checklist:
 Can export full backup JSON (from Reports page)
 Can import backup JSON (from Settings page)
 Import validation rejects invalid JSON (show error)
 Import validation rejects JSON without required keys (show error)
 Import Merge mode adds new records without duplicating (test with same ID)
 Import Replace mode clears all and restores backup (test by clearing manually first)
 After import, page reloads and data is persisted
 Clear All Data shows double confirmation
 Clear All Data wipes localStorage and reloads page
 After clear, app shows first-launch onboarding (if implemented) or empty state
Milestone 10: Attachments (Receipt Images)
Goal: Allow uploading images to Transactions and WorkItems, store metadata, show preview. Tasks:
Add attachment upload to TransactionModal and WorkItemModal:
File input (accept image/jpeg, image/png, max 5MB per file, max 3 files)
On file select:
Validate file size (<= 5MB) and type (JPEG/PNG)
Create objectURL via URL.createObjectURL(file)
Store metadata: {id: uuid, fileName, fileSize, fileType, objectURL, uploadedAt}
Show thumbnail previews below input (with remove button)
Display attachments in TransactionDetailModal and WorkItemDetail:
Show thumbnail grid (clickable)
Click thumbnail → open full-size image in modal or new tab
Add warning text in upload UI:
"Images are stored in browser memory and may be lost if cache is cleared. For critical receipts, keep physical or cloud backup."
On delete Transaction/WorkItem:
Revoke all objectURLs via URL.revokeObjectURL(objectURL) to free memory
Create utils/attachments.js with:
createAttachment(file) → returns {id, fileName, fileSize, fileType, objectURL, uploadedAt}
revokeAttachments(attachments) → calls URL.revokeObjectURL for each
Manual Test Checklist:
 Can upload image to Transaction (JPEG/PNG)
 File size validation works (reject > 5MB with error)
 Max 3 files per transaction/work item
 Thumbnail previews show after upload
 Can remove attachment before saving
 Attachments persist after saving (metadata in localStorage)
 Transaction/WorkItem detail shows attachment thumbnails
 Clicking thumbnail opens full-size image
 Deleting Transaction/WorkItem revokes objectURLs (check browser DevTools memory)
 Warning text about cache clearing is visible
Milestone 11: Polish (Responsive, Accessibility, UX)
Goal: Mobile-first responsive design, accessibility, loading states, empty states, error handling. Tasks:
Responsive design:
Test all pages on mobile (<640px), tablet (640-1024px), desktop (>1024px)
Ensure navigation switches: Sidebar (desktop) → Bottom nav (mobile)
Ensure modals switch: Center modal (desktop) → Bottom sheet (mobile)
Ensure lists switch: Table (desktop) → Cards (mobile)
Accessibility:
Add aria-label to all icon-only buttons
Ensure keyboard navigation works (Tab, Enter, Esc)
Ensure focus styles are visible (Tailwind focus:ring)
Ensure color contrast meets WCAG AA (use contrast checker)
Test with screen reader (VoiceOver/NVDA) on key flows (add transaction, create party)
Loading states:
Show loading spinner on app initial load (while reading localStorage)
Show skeleton loaders for lists (transactions, parties, work items) if data is loading (placeholder for future async)
Empty states:
Add empty state components to all lists (transactions, parties, work items, inventory, reports)
Include icon, message, and CTA button
Error states:
Form validation errors (inline, red text)
Toast notifications for success/error (e.g., "Transaction added", "Failed to delete Party")
Error boundaries (React ErrorBoundary) to catch crashes (show friendly error page)
Performance:
Virtualize long lists (react-window) if >100 items
Debounce search inputs (300ms)
Memoize expensive computations (useMemo for balance/overdue calculations)
UX polish:
Add transitions/animations (Tailwind transition, duration-200)
Add hover states to buttons/cards
Add loading states to buttons (disable + spinner while saving)
Add success toast after every CRUD action
Manual Test Checklist:
 App is fully responsive (test on mobile, tablet, desktop)
 Navigation switches correctly (sidebar ↔ bottom nav)
 Modals work on all screen sizes
 All buttons have aria-label (test with screen reader)
 Keyboard navigation works (can add transaction with keyboard only)
 Focus styles are visible
 Color contrast passes WCAG AA (use checker tool)
 Loading spinner shows on initial load
 Empty states show when lists are empty
 Form validation errors show inline
 Success toasts show after actions
 Error boundaries catch crashes (test by throwing error in component)
 Long lists (>100 items) are virtualized (test with dummy data)
 Search inputs are debounced (test with console.log)
 Hover states work on buttons/cards
 Transitions are smooth
Milestone 12: PWA (Optional - Only if Easy)
Goal: Add basic PWA support for offline caching and install prompt. Tasks:
Add PWA plugin to Vite:
Install vite-plugin-pwa
Configure in vite.config.js with:
Service worker (workbox) to cache app shell
Manifest.json with app name, icons, theme color
Create public/manifest.json:
App name: "MB Cash"
Short name: "MB Cash"
Icons: 192x192, 512x512 (use placeholder or generate)
Theme color: Tailwind primary color
Background color: white
Display: standalone
Add service worker registration in main.jsx (if PWA plugin doesn't auto-register)
Test PWA:
Run npm run build && npm run preview
Open in Chrome, check Lighthouse PWA score
Test "Add to Home Screen" on mobile
Manual Test Checklist (if implemented):
 App has manifest.json (check Network tab)
 Service worker registers (check DevTools → Application → Service Workers)
 App works offline (load once, disconnect network, reload → should work)
 "Add to Home Screen" prompt appears (Chrome mobile)
 Lighthouse PWA score > 90
F) Code Review Checklist
Use this checklist after Codex implements each milestone to ensure quality and correctness.
Data Integrity
 All entity IDs are UUID v4 (use crypto.randomUUID())
 All entities have createdAt and updatedAt timestamps (ISO format)
 updatedAt updates on every edit
 No orphaned references (e.g., deleted Party still referenced in Transaction)
 Transfer transactions always come in pairs with same transferId
 WorkItem paidAmount and outstanding computed correctly (includes deposit + payments)
 Party balances computed correctly (Receivable/Payable from transactions + workItems)
 Product currentStock updates correctly on every StockMove
 Account balances computed correctly (sum of all transactions)
Edge Cases
 Cannot delete Party/Account/Category if referenced by transactions/workItems (validation error shown)
 Cannot delete Transaction if linked to WorkItem payment (validation error shown)
 Cannot delete Product if stock > 0 or stockMoves exist (validation error shown)
 Overdue logic handles missing dueDate gracefully (no error, just not overdue)
 Part-payment on WorkItem can exceed totalAmount (show warning but allow, in case of tips/fees)
 Transfer with same From/To account shows validation error
 Negative amounts rejected (validation error)
 Empty required fields rejected (validation error)
 Import/restore handles missing keys gracefully (validation error, not crash)
 LocalStorage quota exceeded handled (show error, prompt to clear data or remove attachments)
Performance
 LocalStorage save is debounced (500ms) to avoid thrashing
 Long lists (>100 items) are virtualized or paginated
 Search inputs are debounced (300ms)
 Expensive computations (balances, overdue) are memoized (useMemo)
 No unnecessary re-renders (check with React DevTools Profiler)
 Large state updates are batched (use single dispatch for multiple changes if possible)
Accessibility
 All icon-only buttons have aria-label
 All form inputs have <label> (visible or aria-label)
 Keyboard navigation works (Tab, Enter, Esc)
 Focus styles are visible (focus:ring in Tailwind)
 Color contrast meets WCAG AA (check with contrast checker)
 Screen reader can navigate and perform key tasks (test with VoiceOver/NVDA)
 Error messages are announced by screen reader (use aria-live if dynamic)
UI Consistency
 All amounts formatted with ₵ symbol and 2 decimals (use formatCurrency())
 All dates formatted consistently (use formatDate())
 Color coding consistent (green = in/receivable, red = out/payable, blue = transfer)
 Status badges consistent (same colors/styles across WorkItems, transactions, etc.)
 Spacing and typography consistent (use Tailwind classes, no inline styles)
 Loading states shown for async actions (button spinners, skeleton loaders)
 Empty states shown for all empty lists (icon + message + CTA)
 Error states shown for validation errors (inline, red text)
 Success toasts shown after CRUD actions
Code Quality
 No console errors or warnings (check browser console)
 No hardcoded values (use constants or settings)
 No duplicate code (extract reusable components/utils)
 Functions are small and single-purpose (<50 lines ideal)
 Variable/function names are descriptive (no x, temp, data)
 Comments only where logic is non-obvious (avoid over-commenting)
 PropTypes or default props for all components (optional, but good practice)
 No unused imports or variables (linter should catch)
Testing
 Manual test checklist passed for milestone
 Tested on mobile, tablet, desktop (responsive)
 Tested on Chrome, Safari, Firefox (cross-browser, if possible)
 Tested with slow network (throttle in DevTools → should still work, offline-first)
 Tested with large datasets (100+ transactions, parties, workItems → should not crash or lag)
 Tested backup/restore flow (export → clear → import → verify data intact)
TODO.md

# MB Cash - Build TODO

## Milestone 1: Scaffold + Core Setup
- [ ] Create Vite + React project, install Tailwind CSS
- [ ] Set up folder structure (components, pages, context, hooks, utils)
- [ ] Create React Router with all routes (Dashboard, Transactions, Parties, WorkItems, Inventory, Reports, Settings)
- [ ] Create AppContext with useReducer (state: transactions, parties, workItems, products, stockMoves, accounts, categories, settings)
- [ ] Create useLocalStorage hook (load on mount, save on dispatch, debounced 500ms)
- [ ] Create Layout component (Sidebar desktop, Bottom nav mobile)
- [ ] Create basic page shells (empty, just headings)
- [ ] Manual test: App loads, can navigate, localStorage persists

## Milestone 2: Accounts, Categories, Settings
- [ ] Create default accounts (Cash, MoMo) and categories on first launch
- [ ] Build Settings page (Business Name, Template Type, Accounts CRUD, Categories CRUD, Data Management placeholders)
- [ ] Create utils/currency.js (formatCurrency helper)
- [ ] Create utils/date.js (formatDate, isOverdue helpers)
- [ ] Create utils/ids.js (UUID generator)
- [ ] Manual test: Settings page works, defaults created, persistence works

## Milestone 3: Transactions (Money In/Out/Transfer)
- [ ] Build Transactions page (filter bar, list, FAB button)
- [ ] Create TransactionModal (type picker, forms for In/Out/Transfer, validation)
- [ ] Create TransactionDetailModal (view, edit, delete)
- [ ] Implement reducer actions (ADD, UPDATE, DELETE, handle transfers as 2 linked transactions)
- [ ] Implement client-side filters (date, type, category, party, account, search)
- [ ] Create TransactionList component (reusable)
- [ ] Manual test: CRUD works, filters work, transfers create 2 linked, color coding correct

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

## Final Code Review
- [ ] Run full Code Review Checklist (data integrity, edge cases, performance, accessibility, UI consistency, code quality, testing)
- [ ] Fix any issues found
- [ ] Write README.md (project overview, setup instructions, features, tech stack)
- [ ] Deploy preview (Vercel/Netlify) and share for user testing

---

**End of TODO.md**

## Security & Privacy
Protects against (in scope):

Someone casually opening the app on a shared device

Accidental edits/deletes and “silent” tampering

Data loss from browser cache clearing or phone/laptop change (via backups)

Malicious or corrupted backup imports

Accidental exposure via exports (by offering optional encryption)

Not fully protectable (out of scope):

Malware, rooted/jailbroken devices, or an attacker with full OS access

Anyone with direct access to the browser profile and developer tools

Advanced reverse engineering of the frontend bundle

Data Classification and Minimization

The app may store business-sensitive information (customer names/phones, transaction history, amounts). Data collection is minimized:

Required: transaction amounts, dates, payment method, and basic party identity

Optional: party phone, notes, attachments metadata

Avoid: storing sensitive government IDs, card details, or unnecessary personal details

Attachments: The MVP should not store large binary images inside LocalStorage. Attachments are stored as lightweight metadata and references (see Attachments section).

App Lock (Basic Confidentiality Control)

The app provides an optional App Lock to prevent casual access.

Design

User can enable a PIN (4–8 digits).

Auto-lock after configurable inactivity (default 2 minutes) and on app background/visibility change.

Lock applies to the UI and prevents showing data until unlocked.

PIN is not recoverable; user can reset the app (with warning) if they forget it.

Acceptance Criteria

AC-L1: When App Lock is enabled, reopening the app shows a lock screen before any balances, names, or amounts are visible.

AC-L2: After X minutes of inactivity (default 2), the app locks and requires PIN to view data.

AC-L3: Switching tabs/minimizing the browser triggers a lock on return (within 5 seconds).

AC-L4: Wrong PIN attempts show an error and do not reveal any data.

AC-L5: Disabling App Lock requires entering the current PIN.

Optional Encryption for Stored Data and Exports (Strongly Recommended)

Because LocalStorage is plaintext, the MVP offers optional encryption using the Web Crypto API.

Design

Toggle: “Encrypt my data (recommended)”

When enabled:

App state is encrypted before writing to LocalStorage.

Backup exports are encrypted by default.

Encryption algorithm: AES-GCM

Key derivation: PBKDF2 with a per-user salt (stored) and reasonable iterations (implementation-defined).

Passphrase is never stored; it is held in memory for the session only.

If encryption is enabled and passphrase is not provided, the app stays locked (cannot load data).

Acceptance Criteria

AC-E1: With encryption enabled, LocalStorage values for app state do not contain readable names, phone numbers, descriptions, or amounts in plaintext.

AC-E2: Encrypted backups cannot be restored without the correct passphrase.

AC-E3: Entering a wrong passphrase does not crash the app and shows a clear “Incorrect passphrase” message.

AC-E4: User can export an encrypted backup file and restore it successfully on a fresh browser install.

AC-E5: Disabling encryption requires the passphrase and re-saves data unencrypted only after explicit confirmation.

Implementation note: If encryption is too heavy for the first MVP, App Lock + encrypted exports only is acceptable, but must be documented clearly.

Import/Restore Safety (Integrity + Availability)

Backup restore is a primary risk surface. The app must validate and protect against corruption and tampering.

Design

Restore flow:

User selects backup file

App validates schema/version and references

App shows a pre-import summary (record counts, date range)

App creates an automatic rollback snapshot (“pre-restore backup”)

App applies restore only after confirmation

Validation includes:

Schema version compatibility (migrations if supported)

Required fields present

ID uniqueness

Reference integrity (e.g., transactions referencing missing parties)

Date/amount types sanity checks

Size limits (reject unreasonably large files)

Acceptance Criteria

AC-I1: Import rejects invalid JSON and shows a user-friendly error without changing existing data.

AC-I2: Import rejects schema-incompatible backups (wrong version) or offers migration if supported.

AC-I3: Import shows a summary (counts of transactions/parties/work items/products; earliest/latest dates) before applying.

AC-I4: App automatically creates a rollback snapshot before applying restore.

AC-I5: If restore fails mid-way, the app reverts to the rollback snapshot and remains usable.

Audit Trail and Change Safety (Integrity)

To reduce accidental or fraudulent changes, the app tracks basic audit fields and constrains destructive actions.

Design

Every record has: id, createdAt, updatedAt

Optional (if multi-user later): createdBy, updatedBy

Deletion policy:

Prefer soft delete: isDeleted, deletedAt, deleteReason

If hard delete is used, block deletion when referenced by other entities (or cascade safely with warnings)

Period lock (optional MVP-lite):

“Close Day” marks a date as closed, requiring PIN to edit transactions on that date.

Acceptance Criteria

AC-A1: Editing a transaction updates updatedAt and the change is reflected in derived balances immediately.

AC-A2: Deleting a party that has linked transactions is blocked with a clear explanation.

AC-A3: Soft-deleted records do not appear in normal lists but remain in backup exports (flagged as deleted).

AC-A4: If “Close Day” exists: transactions on a closed day cannot be edited without PIN/admin unlock.

XSS and Unsafe Rendering Controls (Confidentiality + Integrity)

Client-side storage is vulnerable to XSS. The MVP must be strict about rendering user input.

Design

Do not use dangerouslySetInnerHTML.

Treat all user-supplied strings (notes, descriptions, party names) as plain text.

No dynamic script injection; no eval or new Function.

Limit attachment previews to safe object URLs created by the app (and revoke them when done).

Acceptance Criteria

AC-X1: The codebase contains no dangerouslySetInnerHTML usage.

AC-X2: User-entered strings are rendered as text and cannot execute scripts.

AC-X3: The app does not store executable HTML in state; free-text fields remain plain strings.

AC-X4: Lint/grep check in CI or pre-commit can detect forbidden patterns (dangerouslySetInnerHTML, eval).

Attachments and Media (Privacy + Performance)

Attachments are optional and must not degrade reliability.

Design

MVP stores only attachment metadata:

filename, type, size, createdAt, and optionally a short-lived object URL

Prefer referencing files transiently rather than persisting heavy binaries in LocalStorage.

If persistent attachments are required later, move to IndexedDB (future enhancement).

Acceptance Criteria

AC-M1: Adding an attachment does not significantly increase LocalStorage usage.

AC-M2: If the user refreshes, attachments that were not persisted do not break the app; the UI shows “Attachment unavailable; please reattach” rather than crashing.

AC-M3: Export/backup includes attachment metadata but not large binaries (unless explicitly implemented).

Privacy Disclosures (User-Facing)

The app must clearly disclose its privacy posture.

Design

Add a Settings > Privacy section explaining:

Data is stored locally

Exports can contain sensitive info

Optional encryption and app lock

Limitations (device compromise risk)

No analytics by default (or if added later, must be opt-in).

Acceptance Criteria

AC-P1: Privacy section exists and accurately describes local-only storage and limitations.

AC-P2: App functions normally with analytics disabled (default).

AC-P3: Export flow warns the user that backups may contain sensitive data and recommends encryption.

Security Testing Checklist (MVP)

Minimum manual checks before release:

Lock enabled → cannot see data on reload

Auto-lock triggers on inactivity and tab switch

Wrong PIN/passphrase → safe error, no crash

Import invalid JSON → rejected, no state change

Import valid backup → summary shown, restore success

Restore failure simulation → rollback snapshot restores prior state

No unsafe HTML rendering paths

Acceptance Criteria

AC-T1: All checks above pass on both desktop Chrome and a mobile browser test (at least one).

---

## G) Security & Privacy Implementation

### App Lock (PIN Protection)

**Purpose**: Prevent casual access to sensitive business data on shared devices.

**Design**:
- 4-8 digit PIN protection
- Auto-lock after configurable inactivity (1, 2, 5, 10, or 30 minutes)
- Manual "Lock now" button
- PIN hashing with PBKDF2 (100,000 iterations, SHA-256)
- Change PIN functionality (requires current PIN)
- Disable App Lock (requires PIN verification)

**Storage**:
```javascript
settings.security = {
  appLockEnabled: boolean,
  appLockPinHash: string,     // PBKDF2 hash
  appLockSalt: string,         // Random salt (16 bytes, base64)
  autoLockMinutes: number,     // 1, 2, 5, 10, or 30
  exportsEncryptedByDefault: boolean
}
```

**Acceptance Criteria**:

**AC-S1**: User can enable App Lock by setting a 4-8 digit PIN with confirmation.

**AC-S2**: PIN is hashed with PBKDF2 (100k iterations, SHA-256) and never stored in plaintext.

**AC-S3**: Auto-lock triggers after configured inactivity period (default 2 minutes).

**AC-S4**: Auto-lock triggers when user switches browser tabs or minimizes window.

**AC-S5**: Locked screen shows PIN entry form with no data visible.

**AC-S6**: Incorrect PIN shows error "Incorrect PIN" without crashing or leaking data.

**AC-S7**: Correct PIN unlocks app and restores full functionality.

**AC-S8**: User can change PIN (requires current PIN verification first).

**AC-S9**: User can disable App Lock (requires PIN verification).

**AC-S10**: Manual "Lock now" button immediately locks the app.

---

### Encrypted Backups (Export/Import)

**Purpose**: Protect business data in backup files that leave the device.

**Design**:
- AES-GCM encryption for backup files
- User-provided passphrase (minimum 6 characters)
- Encrypted exports toggled on/off (default: on)
- Automatic detection of encrypted vs. plain backups on import
- Passphrase confirmation on export

**Encryption Details**:
- Algorithm: AES-GCM (256-bit)
- Key Derivation: PBKDF2 with 100,000 iterations, SHA-256
- Random salt: 16 bytes per export
- Random IV: 12 bytes per export
- Encrypted payload includes: `{encrypted: true, algorithm, iterations, salt, iv, ciphertext}`

**Acceptance Criteria**:

**AC-E1**: Export modal offers "Encrypt backup (recommended)" checkbox, checked by default if user preference is set.

**AC-E2**: If encryption enabled, user must enter passphrase (min 6 chars) and confirm.

**AC-E3**: Passphrase mismatch shows error "Passphrases do not match."

**AC-E4**: Encrypted backup downloads as JSON with `{encrypted: true, algorithm, salt, iv, ciphertext}` structure.

**AC-E5**: Import automatically detects encrypted backups and prompts for passphrase.

**AC-E6**: Incorrect passphrase shows error "Incorrect passphrase or unsupported file" without crashing.

**AC-E7**: Correct passphrase decrypts backup and proceeds to import confirmation modal.

**AC-E8**: Plain (unencrypted) export shows warning: "Anyone with this file can read your business data."

**AC-E9**: User can toggle "Use encrypted exports by default" preference in Security settings.

**AC-E10**: Browser without Web Crypto API support shows error "Encryption not supported in this browser."

---

### Rollback Protection (Import Safety)

**Purpose**: Allow users to undo failed or unwanted imports.

**Design**:
- Automatic snapshot before every import (merge or replace)
- Rollback snapshot stored separately in `localStorage` (`mbcash_v1_rollback`)
- Rollback banner appears after successful import
- One-click restore to previous state
- Rollback snapshot cleared after manual restore or new import

**Acceptance Criteria**:

**AC-R1**: Before every import, system saves current state to rollback storage.

**AC-R2**: After import completes, UI shows rollback banner: "Rollback snapshot saved. Restore it if something looks wrong."

**AC-R3**: Clicking "Restore previous snapshot" restores pre-import state and clears rollback.

**AC-R4**: New import operation overwrites previous rollback snapshot.

**AC-R5**: Rollback snapshot does not persist across browser refresh (stored temporarily).

---

### Enhanced Import Validation

**Purpose**: Prevent corrupt or malicious data from breaking the app.

**Design**:
- File size limit: 5MB maximum
- Structure validation: Required keys (transactions, parties, accounts, categories, settings, metadata)
- Version compatibility check
- Summary preview with date ranges
- Merge vs. Replace confirmation with clear warnings

**Acceptance Criteria**:

**AC-V1**: Files larger than 5MB are rejected with error "File too large (max 5MB)."

**AC-V2**: Invalid JSON shows error "Could not parse the selected file. Please select a valid backup JSON."

**AC-V3**: Missing required keys show error "Invalid backup structure. Required fields missing."

**AC-V4**: Import modal shows summary: transaction count, party count, date ranges (earliest → latest).

**AC-V5**: Import modal shows metadata: exported date, app version, data version.

**AC-V6**: Merge mode explanation: "Merge adds new records without touching existing data."

**AC-V7**: Replace mode explanation: "Replace wipes the current workspace and loads the backup."

**AC-V8**: Import confirmation warns: "Importing will modify your current data."

---

### Privacy Disclosures

**Purpose**: Transparent communication about data storage, limitations, and recommendations.

**Design**:
- Dedicated "Privacy" section in Settings
- Clear bullet points explaining local-only storage
- Limitations disclosure (no at-rest encryption yet)
- Recommendations for device security
- Link to SECURITY.md documentation

**Privacy Section Content**:
```
Privacy

SmallBiz Ledger operates entirely on your device. Understanding how data
is stored helps you decide when to export, encrypt, or clear information.

• All data (transactions, parties, work items, attachments metadata) lives
  in this browser.

• No analytics or telemetry runs by default. Nothing is sent to external
  servers.

• Exports contain the full dataset. Use encrypted exports (recommended)
  and store them in a secure location.

• App Lock hides balances and names on shared devices. For stronger
  protection, also secure your device (OS PIN/biometrics).

• Full at-rest encryption for LocalStorage is planned; until then,
  filesystem access still reveals raw data. Keep devices patched and locked.

See docs/SECURITY.md for the complete security posture and controls.
```

**Acceptance Criteria**:

**AC-P1**: Settings page includes Privacy section with accurate disclosures.

**AC-P2**: Privacy section explains local-only storage clearly.

**AC-P3**: Privacy section warns about limitations (no at-rest encryption yet).

**AC-P4**: Privacy section recommends encrypted exports and device security.

**AC-P5**: Privacy section states "No analytics by default."

**AC-P6**: Export modal includes warning: "Backups include every transaction, party, and note in this workspace."

---

### Security Settings UI

**Design**:
- Security section in Settings with two subsections:
  1. App Lock configuration
  2. Encrypted exports preference
- Clear visual separation between enabled/disabled states
- Inline validation errors
- Success toasts for all actions

**Acceptance Criteria**:

**AC-U1**: Security section shows App Lock status: "Enabled • Auto-lock after X min" or "Set a 4–8 digit PIN to block casual access."

**AC-U2**: When App Lock disabled, form shows: PIN input, Confirm PIN, Auto-lock timer selector, "Enable App Lock" button.

**AC-U3**: When App Lock enabled, UI shows: Auto-lock timer dropdown, "Lock now" button, Change PIN form, Disable App Lock form.

**AC-U4**: Change PIN form requires: Current PIN, New PIN, Confirm New PIN.

**AC-U5**: Disable App Lock requires PIN confirmation.

**AC-U6**: Encrypted exports toggle is clearly labeled: "Use encrypted exports by default."

**AC-U7**: All security actions show success toasts: "App lock enabled", "PIN updated", "Encrypted exports enabled", etc.

**AC-U8**: All validation errors display inline with red text.

---

## H) QA Sign-Off Checklists

### Milestone 1-2: Core Setup (AC-001, AC-002, AC-010)

**Transactions (AC-001)**
- [ ] Can create Money In transaction with date, description, category, party, account, amount
- [ ] Can create Money Out transaction with same fields
- [ ] Can create Transfer with from/to accounts, amount, description
- [ ] Transfer creates exactly 2 linked transactions with same transferId
- [ ] All amounts stored as positive numbers, sign derived from type
- [ ] Transaction list filters by: date range, type, category, party, account
- [ ] Transaction list shows correct color coding: green (in), red (out), blue (transfer)
- [ ] Editing transaction updates derived balances immediately
- [ ] Deleting transaction shows confirmation modal
- [ ] Cannot delete transaction linked to WorkItem payment (shows error)

**Parties (AC-002)**
- [ ] Can create Party with name (required), type, phone, email, notes
- [ ] Party list filters by: type, search (name/phone), balance status
- [ ] Customer balance shows receivable (money owed to you)
- [ ] Supplier balance shows payable (money you owe)
- [ ] Balance color coding: green (receivable > 0), red (payable > 0), grey (zero)
- [ ] Overdue flag shows when party has overdue WorkItems or Transactions
- [ ] Party detail tabs show Transactions and Work Items sorted newest first
- [ ] Cannot delete Party with linked transactions or work items (shows error)

**Audit Fields (AC-010)**
- [ ] All entities have: id (UUID), createdAt, updatedAt (ISO timestamps)
- [ ] createdAt displayed in detail views (small grey text)
- [ ] updatedAt shown if different from createdAt (e.g., "Edited 2 days ago")

---

### Milestone 3-4: Payments & Work Items (AC-003, AC-004)

**Part-Payments & Due Dates (AC-003)**
- [ ] Can set dueDate on WorkItem (optional date picker)
- [ ] Can set dueDate on unpaid Transactions (optional)
- [ ] WorkItem shows "Overdue" badge if: dueDate < today AND outstanding > 0 AND status != Closed
- [ ] Party shows "Overdue" badge if any linked item is overdue
- [ ] Dashboard "Total Overdue" sums all overdue amounts correctly
- [ ] Recording payment reduces outstanding and clears overdue when outstanding = 0

**Work Items (AC-004)**
- [ ] Can create WorkItem with: party, description, total, deposit, due date, status, notes
- [ ] Payment status auto-computed: Paid (>= total), Partial (> 0 and < total), Pending (= 0)
- [ ] Overdue status: outstanding > 0 AND dueDate < today AND status != Closed
- [ ] Outstanding = totalAmount - paidAmount
- [ ] paidAmount = deposit + sum of linked Payment transactions
- [ ] Can update status: New → In Progress → Ready → Delivered → Closed (can skip steps)
- [ ] Can record payment from WorkItem detail (creates Payment transaction)
- [ ] WorkItem list filters by: status, payment status, party, date range
- [ ] Deleting WorkItem shows confirmation, warns if payments exist

---

### Milestone 5: Inventory (AC-005)

**Inventory Module**
- [ ] Can enable/disable Inventory in Settings (default: enabled for Trader)
- [ ] Can create Product with: name, SKU, category, cost, selling price, reorder level, stock
- [ ] Stock In: Creates expense transaction if paid, increases currentStock
- [ ] Stock In: If unpaid, creates unpaid expense linked to supplier
- [ ] Stock Out: Decreases currentStock, validates against negative stock
- [ ] Stock Out: Cannot remove more than available stock (shows error)
- [ ] Stock Adjustment: Validates final stock won't be negative
- [ ] Stock Adjustment: Allows positive or negative quantity adjustments
- [ ] Product detail shows: current stock, stock value, movement history
- [ ] Product list shows low stock badge if currentStock <= reorderLevel
- [ ] Cannot delete Product with stock movements or currentStock > 0 (shows error)

---

### Milestone 6-7: Dashboard & Reports (AC-006, AC-007)

**Dashboard (AC-006)**
- [ ] Today's Money In calculates correctly from today's income transactions
- [ ] Today's Money Out calculates correctly from today's expense transactions
- [ ] Total Overdue sums all overdue WorkItems + overdue Transactions
- [ ] Active Work Items counts WorkItems where status != Closed
- [ ] Clicking "Total Overdue" navigates to Parties filtered by Overdue
- [ ] Clicking "Active Work Items" navigates to Work Items filtered by active
- [ ] Overdue Alerts shows top 5 parties/items sorted by days overdue DESC
- [ ] Recent Transactions shows last 10 transactions sorted by date DESC
- [ ] Quick Action buttons open modals with appropriate defaults

**Reports (AC-007)**
- [ ] Date range selector works (default: current month)
- [ ] Summary cards compute: Money In, Money Out, Net Profit, Receivables, Payables
- [ ] Breakdown sections show category totals correctly
- [ ] Top Customers shows top 10 by revenue (sorted DESC)
- [ ] Top Products (Trader) shows top 10 by sales qty/revenue (sorted DESC, limit 10)
- [ ] Account Balances calculate: initialBalance + in - out + transfers
- [ ] Transactions CSV has 8 columns: Date, Type, Description, Category, Party, Account, Amount, Notes
- [ ] Parties CSV has 6 columns: Name, Type, Phone, Email, Balance, Overdue
- [ ] Work Items CSV has 10 columns: ID, Party, Description, Status, Payment Status, Total, Paid, Outstanding, Due Date, Created
- [ ] Inventory CSV has 7 columns: Name, SKU, Category, Stock, Cost, Selling, Value
- [ ] Full Backup JSON includes: transactions, parties, workItems, products, stockMoves, accounts, categories, settings, metadata

---

### Milestone 8-9: Attachments & Data Management (AC-008, AC-009)

**Attachments (AC-008)**
- [ ] Can attach JPEG/PNG image to Transaction or WorkItem
- [ ] File validation: max 5MB, JPEG/PNG only
- [ ] Stores metadata: id, fileName, fileSize, fileType, objectURL, uploadedAt
- [ ] Thumbnail preview shown in detail view (clickable for full size)
- [ ] Warning displayed: "Images stored in browser memory, may be lost if cache cleared"
- [ ] Deleting Transaction/WorkItem revokes objectURLs and removes metadata
- [ ] Max 3 attachments per transaction/work item

**Backup & Restore (AC-009)**
- [ ] Data persists to LocalStorage on every change (debounced 500ms)
- [ ] LocalStorage key is versioned: `mbcash_v1`
- [ ] Export Full Backup downloads: `mbcash-backup-YYYYMMDD.json`
- [ ] Import validates structure and version
- [ ] Import offers Merge (add new) or Replace (clear all) modes
- [ ] Merge mode skips duplicates by ID
- [ ] Replace mode clears all data and loads backup
- [ ] Import confirmation warns: "This will modify your data"
- [ ] After import, page reloads to refresh state
- [ ] Clear All Data shows double confirmation modal
- [ ] Clear All Data wipes LocalStorage and reloads page

---

### Milestone 10-11: Security Features (AC-S*, AC-E*, AC-R*, AC-V*, AC-P*, AC-U*)

**App Lock (AC-S1 through AC-S10)**
- [ ] Can enable App Lock with 4-8 digit PIN
- [ ] PIN confirmation required (must match)
- [ ] PIN stored as PBKDF2 hash (100k iterations, SHA-256), never plaintext
- [ ] Auto-lock triggers after inactivity period (1, 2, 5, 10, or 30 min)
- [ ] Auto-lock triggers on tab switch or window minimize
- [ ] Locked screen shows PIN entry with no data visible
- [ ] Incorrect PIN shows "Incorrect PIN" error without crashing
- [ ] Correct PIN unlocks app and restores functionality
- [ ] Can change PIN (requires current PIN verification)
- [ ] Can disable App Lock (requires PIN verification)
- [ ] Manual "Lock now" button immediately locks app

**Encrypted Backups (AC-E1 through AC-E10)**
- [ ] Export modal offers "Encrypt backup (recommended)" checkbox
- [ ] Checkbox defaults to user preference (settings.security.exportsEncryptedByDefault)
- [ ] Encryption requires passphrase min 6 characters with confirmation
- [ ] Passphrase mismatch shows "Passphrases do not match" error
- [ ] Encrypted backup has structure: `{encrypted: true, algorithm, salt, iv, ciphertext}`
- [ ] Import detects encrypted backups automatically
- [ ] Encrypted import prompts for passphrase
- [ ] Incorrect passphrase shows "Incorrect passphrase or unsupported file" error
- [ ] Correct passphrase decrypts and proceeds to import modal
- [ ] Plain export shows warning: "Anyone with this file can read your business data"
- [ ] Can toggle "Use encrypted exports by default" in Security settings
- [ ] Browser without Web Crypto API shows "Encryption not supported" error

**Rollback Protection (AC-R1 through AC-R5)**
- [ ] Snapshot saved to rollback storage before every import
- [ ] Rollback banner shows after import: "Rollback snapshot saved. Restore it if something looks wrong."
- [ ] "Restore previous snapshot" restores pre-import state
- [ ] Rollback snapshot cleared after restore
- [ ] New import overwrites previous rollback snapshot

**Import Validation (AC-V1 through AC-V8)**
- [ ] Files > 5MB rejected with "File too large (max 5MB)" error
- [ ] Invalid JSON shows "Could not parse the selected file" error
- [ ] Missing required keys shows "Invalid backup structure" error
- [ ] Import modal shows summary: counts for transactions, parties, workItems, products, stockMoves
- [ ] Import modal shows date ranges: earliest → latest for transactions and workItems
- [ ] Import modal shows metadata: exported date, app version, data version
- [ ] Merge explanation displayed: "Merge adds new records without touching existing data"
- [ ] Replace explanation displayed: "Replace wipes the current workspace and loads the backup"
- [ ] Import confirmation warns: "Importing will modify your current data"

**Privacy Disclosures (AC-P1 through AC-P6)**
- [ ] Privacy section exists in Settings
- [ ] Privacy section explains local-only storage
- [ ] Privacy section warns about limitations (no at-rest encryption yet)
- [ ] Privacy section recommends encrypted exports and device security
- [ ] Privacy section states "No analytics by default"
- [ ] Export modal warns: "Backups include every transaction, party, and note"

**Security UI (AC-U1 through AC-U8)**
- [ ] Security section shows App Lock status correctly (enabled/disabled)
- [ ] When disabled, shows: PIN input, Confirm PIN, Auto-lock timer, Enable button
- [ ] When enabled, shows: Auto-lock timer, Lock now button, Change PIN form, Disable form
- [ ] Change PIN requires: Current PIN, New PIN, Confirm New PIN
- [ ] Disable App Lock requires PIN confirmation
- [ ] Encrypted exports toggle clearly labeled
- [ ] All security actions show success toasts
- [ ] All validation errors display inline with red text

---

### Milestone 12: Cross-Browser & Security Testing (AC-T1, AC-X*, AC-M*)

**Security Testing (AC-T1)**
- [ ] Lock enabled → cannot see data on reload
- [ ] Auto-lock triggers on inactivity and tab switch
- [ ] Wrong PIN/passphrase → safe error, no crash
- [ ] Import invalid JSON → rejected, no state change
- [ ] Import valid backup → summary shown, restore success
- [ ] Restore failure simulation → rollback restores prior state
- [ ] No unsafe HTML rendering paths (no dangerouslySetInnerHTML)
- [ ] All checks pass on desktop Chrome
- [ ] All checks pass on at least one mobile browser (Safari iOS or Chrome Android)

**XSS Protection (AC-X1 through AC-X4)**
- [ ] Codebase contains no `dangerouslySetInnerHTML` usage
- [ ] User-entered strings rendered as text, cannot execute scripts
- [ ] App does not store executable HTML in state
- [ ] Free-text fields remain plain strings
- [ ] Lint/grep check can detect forbidden patterns (dangerouslySetInnerHTML, eval)

**Attachments & Media (AC-M1 through AC-M3)**
- [ ] Adding attachment does not significantly increase LocalStorage usage
- [ ] Refreshing after attachment upload does not break app
- [ ] UI shows "Attachment unavailable; please reattach" for non-persisted files
- [ ] Export/backup includes attachment metadata but not large binaries

---

END OF SPEC v1