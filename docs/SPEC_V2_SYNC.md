# SPEC v2 — Sync Across Devices/Users (Supabase)

**Version**: 2.0
**Date**: 2025-01-18
**Status**: Design Specification
**Prerequisites**: SPEC v1 (offline-first, local-only app) must be fully implemented

---

## A) Product Behavior (User Flows)

### 1. Authentication & Onboarding

#### First-Time User (Sign Up)

1. User opens app → sees **Login/Sign Up screen** (no local data)
2. User clicks **"Sign up with email"**
3. Enters: Email, Password (min 8 chars), Full Name
4. Supabase sends confirmation email (magic link)
5. User clicks link → email verified → redirected to app
6. App shows **"Create or Join Organization"** modal:
   - **Create New Organization**: User enters Org Name → becomes **Owner**
   - **Join Existing**: User enters Invite Code → becomes assigned role
7. After org selection, app:
   - Downloads org data from Supabase (accounts, categories, parties, etc.)
   - Stores in IndexedDB with `org_id` namespace
   - Shows Dashboard with sync status: **"Synced ✓"**

#### Returning User (Login)

1. User opens app → sees Login screen
2. Enters email + password → Supabase authenticates
3. App checks `org_members` table → fetches user's orgs
4. If **single org**: Auto-selects and loads data
5. If **multiple orgs**: Shows **"Select Organization"** modal
6. User picks org → app loads that org's data from IndexedDB
7. Background sync starts: Pull latest changes since `last_sync_at`

#### Logout

1. User clicks **"Logout"** (Settings > Account)
2. Confirmation modal: **"You have X pending changes. Sync before logout?"**
   - If pending: **"Sync & Logout"** or **"Logout Anyway"** (warns data loss)
   - If synced: Direct logout
3. On logout:
   - Clears auth session
   - Keeps local IndexedDB (for offline access on re-login)
   - Redirects to Login screen

---

### 2. Organization Management

#### Creating an Organization

1. **Owner** (first user) creates org during onboarding or from Settings
2. Form fields:
   - **Org Name** (required, e.g., "Ama's Boutique")
   - **Industry** (dropdown: Trader/Tailor/Service - sets default template)
3. On submit:
   - Creates `orgs` row with `owner_id = user.id`
   - Creates `org_members` row: `{org_id, user_id, role: 'owner'}`
   - Initializes default accounts + categories (same as v1)
4. User is now **Owner** of that org

#### Inviting Users

**Roles**:
- **Owner**: Full control (delete org, manage members, full CRUD)
- **Admin**: Manage data, invite users, no org deletion
- **Cashier**: Create/edit transactions, parties, work items (no delete, no settings)
- **Viewer**: Read-only access

**Invite Flow** (Admin/Owner only):
1. Settings > **Team Members** > **"Invite User"** button
2. Modal form:
   - **Email** (optional, for email invite)
   - **Role** (dropdown: Admin/Cashier/Viewer)
   - Generates **Invite Code** (6-char alphanumeric, e.g., `A3X7K9`)
3. On submit:
   - Creates `org_invites` row: `{org_id, code, role, email, expires_at: now+7days, created_by}`
   - If email provided: Sends invite email with code + join link
   - Shows success: **"Invite code: A3X7K9 (expires in 7 days)"**

**Joining via Invite**:
1. New user signs up → sees **"Join Organization"** option
2. Enters invite code → validates:
   - Code exists, not expired, not already used
3. On valid code:
   - Creates `org_members` row with assigned role
   - Marks `org_invites.used_at = now`
   - Loads org data
4. User now has access to that org

#### Switching Organizations (Multi-Org Users)

1. User clicks **Org Name** in header → dropdown shows all orgs
2. Selects different org → modal: **"Switch to [Org Name]?"**
   - Warns: **"Unsaved changes in current org will sync first"**
3. On confirm:
   - Triggers sync for current org
   - Switches `active_org_id` in local state
   - Loads new org's data from IndexedDB
   - Syncs new org in background

---

### 3. Offline/Online Behavior

#### Online/Offline Indicator

**UI Components**:
- **Header badge**:
  - 🟢 **"Online"** (green) - Connected, synced
  - 🟡 **"Syncing..."** (yellow) - Upload/download in progress
  - 🔴 **"Offline"** (red) - No connection
  - ⚠️ **"Pending (X)"** (orange) - X changes waiting to sync
  - ❌ **"Sync Error"** (red) - Failed, retry available

**Status Logic**:
```javascript
syncStatus = {
  online: navigator.onLine,
  syncing: false,
  pendingCount: outbox.length,
  lastSyncAt: timestamp,
  lastError: null
}
```

#### Offline Create/Edit/Delete Flow

**All mutations work identically offline and online**:

1. **User creates a transaction** (offline):
   - App validates form locally
   - Generates client-side UUID: `id = crypto.randomUUID()`
   - Writes to IndexedDB `transactions` table:
     ```javascript
     {
       id: "uuid-client-generated",
       org_id: "current-org-id",
       amount: 100,
       // ... other fields
       created_at: now,
       updated_at: now,
       created_by: user.id,
       updated_by: user.id,
       _sync_status: "pending_create"
     }
     ```
   - Writes to IndexedDB `outbox` table:
     ```javascript
     {
       id: "outbox-uuid",
       org_id: "current-org-id",
       entity: "transactions",
       operation: "create",
       entity_id: "uuid-client-generated",
       payload: {/* full transaction object */},
       created_at: now,
       tries: 0,
       last_error: null
     }
     ```
   - Updates UI immediately (optimistic update)
   - Badge shows: 🔴 **"Offline"** + ⚠️ **"Pending (1)"**

2. **User edits a party** (offline):
   - Updates IndexedDB `parties` table
   - Sets `_sync_status = "pending_update"`, `updated_at = now`
   - Writes to `outbox`: `{entity: "parties", operation: "update", ...}`

3. **User deletes a work item** (offline):
   - Sets `deleted_at = now` in IndexedDB (soft delete)
   - Sets `_sync_status = "pending_delete"`
   - Writes to `outbox`: `{operation: "delete", ...}`
   - UI hides the item immediately

#### Sync When Online Returns

**Automatic Sync Trigger**:
- `window.addEventListener('online')` → triggers sync
- Every 30 seconds if online (background interval)
- Manual: User clicks **"Sync Now"** button (⟳ icon)

**Sync Worker Process**:

**Phase 1: Push (Upload Outbox)**
```
FOR EACH item in outbox (sorted by created_at ASC):
  1. Check if entity still exists in IndexedDB (user might have re-deleted)
  2. If operation = "create":
     - supabase.from(entity).upsert(payload)
  3. If operation = "update":
     - supabase.from(entity).update(payload).eq('id', entity_id)
  4. If operation = "delete":
     - supabase.from(entity).update({deleted_at: now}).eq('id', entity_id)
  5. On success:
     - Remove from outbox
     - Set _sync_status = "synced"
  6. On error (409 conflict, 403 permission):
     - Increment tries
     - Set last_error
     - If tries > 3: Mark as "failed", notify user
```

**Phase 2: Pull (Download Remote Changes)**
```
FOR EACH entity table (transactions, parties, accounts, etc.):
  1. Query: SELECT * FROM entity WHERE org_id = $1 AND updated_at > $last_sync_at
  2. FOR EACH remote row:
     - Check if exists in IndexedDB
     - If not: INSERT (new row from another device/user)
     - If exists:
       - If _sync_status = "synced": UPDATE (remote is newer)
       - If _sync_status = "pending_*": CONFLICT (see conflict strategy)
  3. Update last_sync_at = max(remote.updated_at)
```

**Phase 3: Realtime Subscription (Optional, Online Only)**
```
supabase
  .channel(`org:${org_id}`)
  .on('postgres_changes', {event: '*', schema: 'public', table: 'transactions', filter: `org_id=eq.${org_id}`}, (payload) => {
    // Receive real-time insert/update/delete from other users
    // Apply to IndexedDB if not in outbox (avoid echo)
    // Update UI immediately
  })
  .subscribe()
```

**Sync Completion**:
- Badge updates: 🟢 **"Online"** + **"Synced ✓"**
- Toast: **"Synced X changes"** (success) or **"Sync failed: [error]"** (error)

---

### 4. Conflict Resolution Strategy

**MVP Approach: Last-Write-Wins (LWW) by `updated_at`**

**Rule**: Server timestamp (`updated_at`) always wins. Client defers to server.

**Conflict Scenario**:
1. Device A (offline): Edits Party X → `updated_at_A = 10:00:00`
2. Device B (online): Edits Party X → `updated_at_B = 10:01:00` (syncs to server)
3. Device A reconnects:
   - Push: Tries to update Party X with `updated_at_A = 10:00:00`
   - Pull: Receives Party X with `updated_at_B = 10:01:00`
   - **Resolution**: Server version (B) wins
   - Device A's local change is **overwritten** by server version
   - User sees toast: ⚠️ **"Some changes were overwritten by newer updates from another device"**

**Why LWW?**:
- Simple, no manual merge UI
- Rare in single-user scenarios
- For multi-user: Encourages real-time work (reduces offline edit windows)

**Trade-offs**:
- **Data loss risk**: If User A edits offline for hours while User B edits online, User A loses changes
- **Mitigation**:
  - Show **"Last synced: X minutes ago"** prominently
  - Warn on logout if `pendingCount > 0`
  - Future: Add conflict log for review (SPEC v3)

**Alternative (Not Implemented in MVP)**:
- **Server-Wins with Conflict Bucket**: Store conflicted local changes in `conflicts` table for user review. Adds complexity but prevents silent loss. Consider for SPEC v3.

---

## B) Data Model (Postgres Tables)

### Core Tables

#### `orgs` (Organizations)
```sql
CREATE TABLE orgs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  industry TEXT CHECK (industry IN ('trader', 'tailor', 'service')),
  owner_id UUID NOT NULL REFERENCES auth.users(id),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  deleted_at TIMESTAMPTZ
);

CREATE INDEX idx_orgs_owner ON orgs(owner_id);
```

#### `org_members` (User-Org Relationships)
```sql
CREATE TABLE org_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id UUID NOT NULL REFERENCES orgs(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('owner', 'admin', 'cashier', 'viewer')),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(org_id, user_id)
);

CREATE INDEX idx_org_members_user ON org_members(user_id);
CREATE INDEX idx_org_members_org ON org_members(org_id);
```

#### `org_invites` (Invitation Codes)
```sql
CREATE TABLE org_invites (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id UUID NOT NULL REFERENCES orgs(id) ON DELETE CASCADE,
  code TEXT NOT NULL UNIQUE, -- 6-char alphanumeric
  role TEXT NOT NULL CHECK (role IN ('admin', 'cashier', 'viewer')),
  email TEXT, -- optional, for email invite
  created_by UUID NOT NULL REFERENCES auth.users(id),
  created_at TIMESTAMPTZ DEFAULT now(),
  expires_at TIMESTAMPTZ NOT NULL,
  used_at TIMESTAMPTZ,
  used_by UUID REFERENCES auth.users(id)
);

CREATE INDEX idx_org_invites_code ON org_invites(code) WHERE used_at IS NULL;
CREATE INDEX idx_org_invites_org ON org_invites(org_id);
```

#### `profiles` (User Metadata - Optional)
```sql
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);
```

---

### Domain Tables (Multi-Tenant with `org_id`)

**Common Fields for ALL Domain Tables**:
```sql
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id UUID NOT NULL REFERENCES orgs(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  created_by UUID REFERENCES auth.users(id),
  updated_by UUID REFERENCES auth.users(id),
  deleted_at TIMESTAMPTZ -- soft delete
```

#### `accounts`
```sql
CREATE TABLE accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id UUID NOT NULL REFERENCES orgs(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('cash', 'momo', 'bank', 'other')),
  initial_balance NUMERIC(15,2) DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  created_by UUID REFERENCES auth.users(id),
  updated_by UUID REFERENCES auth.users(id),
  deleted_at TIMESTAMPTZ
);

CREATE INDEX idx_accounts_org ON accounts(org_id) WHERE deleted_at IS NULL;
```

#### `categories`
```sql
CREATE TABLE categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id UUID NOT NULL REFERENCES orgs(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('income', 'expense')),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  created_by UUID REFERENCES auth.users(id),
  updated_by UUID REFERENCES auth.users(id),
  deleted_at TIMESTAMPTZ
);

CREATE INDEX idx_categories_org ON categories(org_id) WHERE deleted_at IS NULL;
```

#### `parties`
```sql
CREATE TABLE parties (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id UUID NOT NULL REFERENCES orgs(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('customer', 'supplier', 'both')),
  phone TEXT,
  email TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  created_by UUID REFERENCES auth.users(id),
  updated_by UUID REFERENCES auth.users(id),
  deleted_at TIMESTAMPTZ
);

CREATE INDEX idx_parties_org ON parties(org_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_parties_name ON parties(org_id, name) WHERE deleted_at IS NULL;
```

#### `transactions`
```sql
CREATE TABLE transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id UUID NOT NULL REFERENCES orgs(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('income', 'expense', 'transfer', 'payment')),
  date DATE NOT NULL,
  amount NUMERIC(15,2) NOT NULL CHECK (amount >= 0),
  description TEXT,
  notes TEXT,

  -- References (nullable)
  category_id UUID REFERENCES categories(id),
  party_id UUID REFERENCES parties(id),
  account_id UUID REFERENCES accounts(id),
  work_item_id UUID REFERENCES work_items(id),

  -- Transfer link
  transfer_id UUID, -- shared ID for linked transfer transactions
  from_account_id UUID REFERENCES accounts(id),
  to_account_id UUID REFERENCES accounts(id),

  -- Payment tracking
  paid_amount NUMERIC(15,2) DEFAULT 0,
  due_date DATE,

  -- Attachments (JSON array of metadata)
  attachments JSONB DEFAULT '[]',

  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  created_by UUID REFERENCES auth.users(id),
  updated_by UUID REFERENCES auth.users(id),
  deleted_at TIMESTAMPTZ
);

CREATE INDEX idx_transactions_org ON transactions(org_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_transactions_date ON transactions(org_id, date DESC) WHERE deleted_at IS NULL;
CREATE INDEX idx_transactions_party ON transactions(party_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_transactions_account ON transactions(account_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_transactions_work_item ON transactions(work_item_id) WHERE deleted_at IS NULL;
```

#### `work_items`
```sql
CREATE TABLE work_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id UUID NOT NULL REFERENCES orgs(id) ON DELETE CASCADE,
  number TEXT, -- auto-generated (ORD-001, JOB-042)
  party_id UUID NOT NULL REFERENCES parties(id),
  description TEXT,
  total_amount NUMERIC(15,2) NOT NULL CHECK (total_amount >= 0),
  deposit NUMERIC(15,2) DEFAULT 0 CHECK (deposit >= 0),
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'in_progress', 'ready', 'delivered', 'closed')),
  due_date DATE,
  notes TEXT,
  attachments JSONB DEFAULT '[]',

  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  created_by UUID REFERENCES auth.users(id),
  updated_by UUID REFERENCES auth.users(id),
  deleted_at TIMESTAMPTZ
);

CREATE INDEX idx_work_items_org ON work_items(org_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_work_items_party ON work_items(party_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_work_items_status ON work_items(org_id, status) WHERE deleted_at IS NULL;
CREATE INDEX idx_work_items_number ON work_items(org_id, number) WHERE deleted_at IS NULL;
```

#### `products`
```sql
CREATE TABLE products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id UUID NOT NULL REFERENCES orgs(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  sku TEXT,
  category TEXT,
  cost_price NUMERIC(15,2) DEFAULT 0,
  selling_price NUMERIC(15,2) DEFAULT 0,
  reorder_level NUMERIC(15,2) DEFAULT 0,
  current_stock NUMERIC(15,2) DEFAULT 0,

  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  created_by UUID REFERENCES auth.users(id),
  updated_by UUID REFERENCES auth.users(id),
  deleted_at TIMESTAMPTZ
);

CREATE INDEX idx_products_org ON products(org_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_products_name ON products(org_id, name) WHERE deleted_at IS NULL;
```

#### `stock_moves`
```sql
CREATE TABLE stock_moves (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id UUID NOT NULL REFERENCES orgs(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES products(id),
  type TEXT NOT NULL CHECK (type IN ('in', 'out', 'adjustment')),
  quantity NUMERIC(15,2) NOT NULL, -- positive for in/adjustment+, negative for out/adjustment-
  date DATE NOT NULL,
  reason TEXT,
  work_item_id UUID REFERENCES work_items(id),
  notes TEXT,

  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  created_by UUID REFERENCES auth.users(id),
  updated_by UUID REFERENCES auth.users(id),
  deleted_at TIMESTAMPTZ
);

CREATE INDEX idx_stock_moves_org ON stock_moves(org_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_stock_moves_product ON stock_moves(product_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_stock_moves_date ON stock_moves(org_id, date DESC) WHERE deleted_at IS NULL;
```

---

### Sync Metadata Table (Client-Side Only, IndexedDB)

**Not in Postgres**. Stored locally in IndexedDB:

#### `sync_state` (Local IndexedDB Table)
```javascript
{
  org_id: "uuid",
  last_sync_at: "2025-01-18T10:30:00Z",
  last_pull_at: "2025-01-18T10:30:00Z",
  last_push_at: "2025-01-18T10:29:55Z",
  pending_count: 0,
  last_error: null
}
```

#### `outbox` (Local IndexedDB Table)
```javascript
{
  id: "uuid",
  org_id: "uuid",
  entity: "transactions", // table name
  operation: "create" | "update" | "delete",
  entity_id: "uuid", // ID of the entity being synced
  payload: {/* full entity object */},
  created_at: "ISO timestamp",
  tries: 0,
  last_error: null,
  last_tried_at: null
}
```

---

## C) Security Model (Row Level Security)

### RLS Policies

**Enable RLS on ALL domain tables**:
```sql
ALTER TABLE accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE parties ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE work_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE stock_moves ENABLE ROW LEVEL SECURITY;
ALTER TABLE orgs ENABLE ROW LEVEL SECURITY;
ALTER TABLE org_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE org_invites ENABLE ROW LEVEL SECURITY;
```

---

### Helper Function: Check Org Membership

```sql
CREATE OR REPLACE FUNCTION user_is_org_member(org_uuid UUID)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM org_members
    WHERE org_id = org_uuid
      AND user_id = auth.uid()
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION user_org_role(org_uuid UUID)
RETURNS TEXT AS $$
BEGIN
  RETURN (
    SELECT role FROM org_members
    WHERE org_id = org_uuid
      AND user_id = auth.uid()
    LIMIT 1
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

---

### Policy Examples

#### `accounts` Policies

**SELECT** (Read):
```sql
CREATE POLICY "Users can view accounts in their orgs"
ON accounts FOR SELECT
USING (user_is_org_member(org_id));
```

**INSERT** (Create):
```sql
CREATE POLICY "Admins/Owners can create accounts"
ON accounts FOR INSERT
WITH CHECK (
  user_is_org_member(org_id)
  AND user_org_role(org_id) IN ('owner', 'admin')
);
```

**UPDATE**:
```sql
CREATE POLICY "Admins/Owners can update accounts"
ON accounts FOR UPDATE
USING (
  user_is_org_member(org_id)
  AND user_org_role(org_id) IN ('owner', 'admin')
)
WITH CHECK (
  user_is_org_member(org_id)
  AND user_org_role(org_id) IN ('owner', 'admin')
);
```

**DELETE** (Soft Delete):
```sql
CREATE POLICY "Admins/Owners can delete accounts"
ON accounts FOR UPDATE
USING (
  user_is_org_member(org_id)
  AND user_org_role(org_id) IN ('owner', 'admin')
)
WITH CHECK (deleted_at IS NOT NULL); -- soft delete only
```

---

#### `transactions` Policies

**SELECT**:
```sql
CREATE POLICY "Users can view transactions in their orgs"
ON transactions FOR SELECT
USING (user_is_org_member(org_id));
```

**INSERT**:
```sql
CREATE POLICY "Cashiers+ can create transactions"
ON transactions FOR INSERT
WITH CHECK (
  user_is_org_member(org_id)
  AND user_org_role(org_id) IN ('owner', 'admin', 'cashier')
);
```

**UPDATE**:
```sql
CREATE POLICY "Cashiers+ can update transactions"
ON transactions FOR UPDATE
USING (
  user_is_org_member(org_id)
  AND user_org_role(org_id) IN ('owner', 'admin', 'cashier')
)
WITH CHECK (
  user_is_org_member(org_id)
  AND user_org_role(org_id) IN ('owner', 'admin', 'cashier')
);
```

**DELETE**:
```sql
CREATE POLICY "Admins+ can delete transactions"
ON transactions FOR UPDATE
USING (
  user_is_org_member(org_id)
  AND user_org_role(org_id) IN ('owner', 'admin')
)
WITH CHECK (deleted_at IS NOT NULL);
```

---

#### Role Permission Matrix

| Entity | Owner | Admin | Cashier | Viewer |
|--------|-------|-------|---------|--------|
| **Org Settings** | Full | Read | None | None |
| **Team Members** | Full | Invite/Remove | None | Read |
| **Accounts** | Full | Full | Read | Read |
| **Categories** | Full | Full | Read | Read |
| **Transactions** | Full | Full | Create/Edit | Read |
| **Parties** | Full | Full | Create/Edit | Read |
| **Work Items** | Full | Full | Create/Edit/Status | Read |
| **Products** | Full | Full | Create/Edit | Read |
| **Stock Moves** | Full | Full | Create | Read |
| **Reports/Exports** | Full | Full | View | View |

**"Full"** = Create, Read, Update, Delete (soft)
**"Create/Edit"** = Create, Read, Update (no delete)
**"Read"** = SELECT only

---

### Invitation Security

**RLS on `org_invites`**:

**SELECT** (View Invites):
```sql
CREATE POLICY "Admins+ can view org invites"
ON org_invites FOR SELECT
USING (
  user_is_org_member(org_id)
  AND user_org_role(org_id) IN ('owner', 'admin')
);
```

**INSERT** (Create Invite):
```sql
CREATE POLICY "Admins+ can create invites"
ON org_invites FOR INSERT
WITH CHECK (
  user_is_org_member(org_id)
  AND user_org_role(org_id) IN ('owner', 'admin')
  AND expires_at > now()
  AND expires_at <= now() + interval '30 days' -- max 30 days
);
```

**UPDATE** (Mark as Used):
```sql
CREATE POLICY "System can mark invites as used"
ON org_invites FOR UPDATE
USING (code IS NOT NULL) -- public validation
WITH CHECK (used_at IS NOT NULL AND used_by IS NOT NULL);
```

**Validation Logic** (Client-Side + Edge Function):
1. User enters invite code → client queries:
   ```sql
   SELECT * FROM org_invites
   WHERE code = $1
     AND used_at IS NULL
     AND expires_at > now()
   ```
2. If valid → create `org_members` row
3. Update `org_invites`: `used_at = now(), used_by = user.id`

**Security Notes**:
- Invite codes are single-use (checked via `used_at IS NULL`)
- Expire after 7 days (default) or 30 days max
- Only Admins/Owners can create invites
- Codes are random 6-char (36^6 = 2.2 billion combinations, low collision risk)

---

## D) Sync Architecture (Offline-First, Local-First)

### Local Store (IndexedDB with Dexie)

**Install Dexie**:
```bash
npm install dexie
```

**Schema** (`src/db/schema.js`):
```javascript
import Dexie from 'dexie'

export const db = new Dexie('mbcash_v2')

db.version(1).stores({
  // Domain tables (each has org_id index)
  accounts: 'id, org_id, [org_id+deleted_at], updated_at',
  categories: 'id, org_id, [org_id+deleted_at], updated_at',
  parties: 'id, org_id, [org_id+deleted_at], updated_at',
  transactions: 'id, org_id, [org_id+deleted_at], date, updated_at',
  work_items: 'id, org_id, [org_id+deleted_at], updated_at',
  products: 'id, org_id, [org_id+deleted_at], updated_at',
  stock_moves: 'id, org_id, [org_id+deleted_at], updated_at',

  // Sync metadata
  outbox: '++id, org_id, created_at, [org_id+created_at]',
  sync_state: 'org_id',

  // Auth/org metadata
  user_orgs: 'org_id, user_id', // cached org memberships
})
```

**Namespace by `org_id`**:
- All queries filter by active `org_id`
- Switching orgs = switching namespace
- Example: `db.transactions.where('org_id').equals(activeOrgId).toArray()`

---

### Outbox Pattern

**Every mutation writes to outbox**:

**Example: Create Transaction (Offline)**:
```javascript
async function createTransaction(transaction, orgId, userId) {
  const id = crypto.randomUUID()
  const now = new Date().toISOString()

  const entity = {
    id,
    org_id: orgId,
    ...transaction,
    created_at: now,
    updated_at: now,
    created_by: userId,
    updated_by: userId,
    _sync_status: 'pending_create', // client-only field
  }

  // Write to IndexedDB
  await db.transactions.add(entity)

  // Write to outbox
  await db.outbox.add({
    org_id: orgId,
    entity: 'transactions',
    operation: 'create',
    entity_id: id,
    payload: entity,
    created_at: now,
    tries: 0,
    last_error: null,
  })

  // Update UI (already done via state/context)
  return entity
}
```

**Update/Delete follow same pattern** (write to table + outbox).

---

### Sync Worker

**Push Phase (Upload Outbox)**:

```javascript
async function pushOutbox(orgId, supabase) {
  const items = await db.outbox
    .where('org_id').equals(orgId)
    .sortBy('created_at') // FIFO order

  for (const item of items) {
    try {
      // Check if entity still exists (user might have deleted locally)
      const localEntity = await db[item.entity].get(item.entity_id)
      if (!localEntity && item.operation !== 'delete') {
        // Entity deleted locally after outbox entry → skip
        await db.outbox.delete(item.id)
        continue
      }

      if (item.operation === 'create' || item.operation === 'update') {
        // Upsert (create or update)
        const { data, error } = await supabase
          .from(item.entity)
          .upsert(item.payload, { onConflict: 'id' })

        if (error) throw error

        // Success → remove from outbox
        await db.outbox.delete(item.id)

        // Update local sync status
        await db[item.entity].update(item.entity_id, {
          _sync_status: 'synced'
        })
      }

      if (item.operation === 'delete') {
        // Soft delete on server
        const { error } = await supabase
          .from(item.entity)
          .update({ deleted_at: new Date().toISOString() })
          .eq('id', item.entity_id)

        if (error && error.code !== 'PGRST116') throw error // ignore if already deleted

        await db.outbox.delete(item.id)
      }

    } catch (error) {
      console.error('Push failed:', item, error)

      // Increment tries
      await db.outbox.update(item.id, {
        tries: item.tries + 1,
        last_error: error.message,
        last_tried_at: new Date().toISOString(),
      })

      // Stop if permission error (user role changed)
      if (error.code === '42501' || error.code === 'PGRST301') {
        throw new Error('Permission denied. Contact org admin.')
      }

      // Continue to next item for retryable errors
    }
  }
}
```

---

**Pull Phase (Download Remote Changes)**:

```javascript
async function pullRemoteChanges(orgId, supabase) {
  const syncState = await db.sync_state.get(orgId) || { last_pull_at: '1970-01-01T00:00:00Z' }
  const lastPullAt = syncState.last_pull_at

  const entities = ['accounts', 'categories', 'parties', 'transactions', 'work_items', 'products', 'stock_moves']

  for (const entity of entities) {
    const { data: remoteRows, error } = await supabase
      .from(entity)
      .select('*')
      .eq('org_id', orgId)
      .gt('updated_at', lastPullAt)
      .order('updated_at', { ascending: true })

    if (error) throw error

    for (const remoteRow of remoteRows) {
      const localRow = await db[entity].get(remoteRow.id)

      if (!localRow) {
        // New row from another device/user → insert
        await db[entity].add({ ...remoteRow, _sync_status: 'synced' })
      } else {
        // Conflict check
        if (localRow._sync_status === 'synced' || localRow._sync_status === 'pending_delete') {
          // Local is synced or deleted → server wins, update local
          await db[entity].update(remoteRow.id, { ...remoteRow, _sync_status: 'synced' })
        } else if (localRow._sync_status.startsWith('pending_')) {
          // Local has pending changes → CONFLICT
          // LWW: Compare updated_at
          const localTime = new Date(localRow.updated_at).getTime()
          const remoteTime = new Date(remoteRow.updated_at).getTime()

          if (remoteTime > localTime) {
            // Server is newer → overwrite local, discard pending change
            await db[entity].update(remoteRow.id, { ...remoteRow, _sync_status: 'synced' })

            // Remove from outbox (conflict lost)
            await db.outbox.where({ entity, entity_id: remoteRow.id }).delete()

            // Log conflict (optional)
            console.warn('Conflict resolved: server wins', { entity, id: remoteRow.id })
          } else {
            // Local is newer → keep local, will push later
            // Do nothing (local pending change remains)
          }
        }
      }
    }
  }

  // Update last pull timestamp
  const now = new Date().toISOString()
  await db.sync_state.put({
    org_id: orgId,
    last_pull_at: now,
    last_sync_at: now,
    pending_count: await db.outbox.where('org_id').equals(orgId).count(),
  })
}
```

---

**Full Sync Function**:

```javascript
async function syncOrg(orgId, supabase) {
  if (!navigator.onLine) {
    console.log('Offline, skipping sync')
    return { success: false, reason: 'offline' }
  }

  try {
    // Phase 1: Push outbox
    await pushOutbox(orgId, supabase)

    // Phase 2: Pull remote changes
    await pullRemoteChanges(orgId, supabase)

    // Phase 3: Update sync state
    const syncState = await db.sync_state.get(orgId)
    await db.sync_state.put({
      ...syncState,
      last_sync_at: new Date().toISOString(),
      pending_count: await db.outbox.where('org_id').equals(orgId).count(),
      last_error: null,
    })

    return { success: true }
  } catch (error) {
    console.error('Sync failed', error)

    // Update sync state with error
    const syncState = await db.sync_state.get(orgId) || {}
    await db.sync_state.put({
      ...syncState,
      org_id: orgId,
      last_error: error.message,
      pending_count: await db.outbox.where('org_id').equals(orgId).count(),
    })

    return { success: false, error: error.message }
  }
}
```

---

### Realtime Subscription (Optional Enhancement)

**Subscribe to org changes**:
```javascript
function subscribeToOrgChanges(orgId, supabase) {
  const channel = supabase.channel(`org:${orgId}`)

  const entities = ['transactions', 'parties', 'work_items', 'accounts', 'categories', 'products', 'stock_moves']

  entities.forEach(entity => {
    channel.on(
      'postgres_changes',
      {
        event: '*', // INSERT, UPDATE, DELETE
        schema: 'public',
        table: entity,
        filter: `org_id=eq.${orgId}`
      },
      async (payload) => {
        const { eventType, new: newRow, old: oldRow } = payload

        // Ignore echo (changes we just pushed)
        const isPendingInOutbox = await db.outbox
          .where({ entity, entity_id: newRow?.id || oldRow?.id })
          .count() > 0

        if (isPendingInOutbox) return // skip echo

        // Apply remote change to local DB
        if (eventType === 'INSERT' || eventType === 'UPDATE') {
          await db[entity].put({ ...newRow, _sync_status: 'synced' })
        } else if (eventType === 'DELETE') {
          await db[entity].update(oldRow.id, {
            deleted_at: new Date().toISOString(),
            _sync_status: 'synced'
          })
        }

        // Trigger UI update (via context/state)
        window.dispatchEvent(new CustomEvent('db-changed', { detail: { entity } }))
      }
    )
  })

  channel.subscribe()

  return () => channel.unsubscribe() // cleanup
}
```

**When to Enable Realtime**:
- Online users see changes from other users within 1-2 seconds
- Reduces need for frequent pull intervals
- Disabled when offline (graceful fallback to pull-only)

---

## E) Acceptance Criteria

### Multi-User Sync

**AC-SYNC-1**: User A creates a transaction offline on Device 1. After Device 1 reconnects and sync completes, User B on Device 2 sees the transaction within 30 seconds (or immediately if Realtime is enabled).

**AC-SYNC-2**: User A edits a party on Device 1 (online). User B on Device 2 (online with Realtime) sees the update within 5 seconds without manual refresh.

**AC-SYNC-3**: User A deletes a work item (soft delete) on Device 1. After sync, Device 2 shows the work item as deleted (hidden from lists).

**AC-SYNC-4**: If User A and User B both edit the same party offline, the version with the later `updated_at` timestamp wins after both devices sync (Last-Write-Wins).

**AC-SYNC-5**: Outbox retries failed syncs automatically. If network is unavailable, pending changes remain in outbox and retry when connection returns.

---

### Organization & Role Management

**AC-ORG-1**: First user who creates an org becomes Owner. Owner can invite Admins, Cashiers, Viewers via invite codes.

**AC-ORG-2**: Invited user enters valid invite code → joins org with assigned role. Code becomes single-use (cannot be reused).

**AC-ORG-3**: Expired invite codes (> 7 days old) cannot be used. User sees error: "Invite code expired."

**AC-ORG-4**: User who is a member of multiple orgs can switch between orgs. Switching syncs current org first, then loads new org data.

**AC-ORG-5**: Owner can remove members from org (except themselves). Removed user loses access immediately (RLS blocks queries).

---

### Role Permissions

**AC-PERM-1**: Viewer role can read all data (transactions, parties, reports) but cannot create, edit, or delete anything. UI hides action buttons (+ Add, Edit, Delete).

**AC-PERM-2**: Cashier role can create/edit transactions, parties, work items but cannot delete or access Settings > Team Members.

**AC-PERM-3**: Admin role has full CRUD on all entities and can invite users, but cannot delete the org or remove Owner.

**AC-PERM-4**: Owner role has full control including org deletion and member removal.

**AC-PERM-5**: If user's role is changed (e.g., Admin → Viewer), permissions take effect immediately. Pending edits from old role fail to sync with 403 error.

---

### Row Level Security

**AC-RLS-1**: User A (Org 1) cannot read or write data from Org 2. Supabase queries filtered by `org_id` return 0 rows for other orgs.

**AC-RLS-2**: Unauthenticated users (no auth token) cannot query any domain tables. All queries return 403 Forbidden.

**AC-RLS-3**: Cashier attempting to delete a transaction (via API) receives 403 Forbidden (RLS blocks delete for Cashiers).

**AC-RLS-4**: If Supabase RLS is disabled on a table, deployment fails (enforced via migration tests).

---

### Offline Functionality

**AC-OFFLINE-1**: User can create transactions, parties, work items while offline. Changes are saved to IndexedDB and appear in UI immediately.

**AC-OFFLINE-2**: Offline changes show badge: "Pending (X)" where X = outbox count. Badge persists across app restarts until sync completes.

**AC-OFFLINE-3**: User can work offline for hours/days. On reconnect, all pending changes sync to server in order (FIFO by `created_at`).

**AC-OFFLINE-4**: If sync fails (e.g., permission denied), user sees error toast: "Sync failed: [error message]". Changes remain in outbox for retry.

**AC-OFFLINE-5**: User logs out with pending changes → sees warning modal: "You have X pending changes. Sync before logout?" If user proceeds, pending changes are lost (outbox cleared).

---

### Conflict Resolution

**AC-CONFLICT-1**: If two users edit the same entity offline, Last-Write-Wins (LWW) by `updated_at` applies. The version with the later timestamp overwrites the earlier one.

**AC-CONFLICT-2**: User sees toast notification: "Some changes were overwritten by newer updates from another device" if their local edits were lost due to LWW.

**AC-CONFLICT-3**: Conflicts do not crash the app or corrupt data. Sync completes successfully even when conflicts occur.

---

### Data Integrity

**AC-DATA-1**: All entities have `created_by` and `updated_by` fields populated with `auth.uid()`. Orphaned records (null user IDs) do not exist.

**AC-DATA-2**: Soft-deleted records (`deleted_at IS NOT NULL`) are hidden from UI but remain in database. Queries filter by `WHERE deleted_at IS NULL`.

**AC-DATA-3**: Client-generated UUIDs (via `crypto.randomUUID()`) do not collide across devices. Sync merges without duplicate ID errors.

**AC-DATA-4**: Transfer transactions always have matching `transfer_id` pairs (one debit, one credit). Orphaned transfers (single transaction) are flagged in reports.

---

### Performance & Scale

**AC-PERF-1**: Initial sync after login (fresh IndexedDB) completes within 10 seconds for orgs with < 1000 total records.

**AC-PERF-2**: Background sync (while app is open) runs every 30 seconds without blocking UI interactions.

**AC-PERF-3**: Switching orgs (with sync) completes within 5 seconds for typical datasets (< 500 records).

**AC-PERF-4**: Outbox processing handles up to 100 pending changes without timeout or memory errors.

---

## F) Setup Instructions (For Codex Implementation)

### 1. Supabase Project Setup

**Create Project**:
1. Go to [supabase.com](https://supabase.com) → **"New Project"**
2. Name: `mbcash-prod` (or similar)
3. Database Password: Strong password (save in 1Password)
4. Region: Closest to target users (e.g., `eu-west-1` for Ghana proximity)
5. Wait for project to provision (~2 minutes)

**Get Credentials**:
1. Project Settings → **API**
2. Copy:
   - **URL**: `https://xxxxx.supabase.co`
   - **anon public key**: `eyJhbGciOi...` (public, safe in frontend)

---

### 2. Environment Variables

**Create `.env.local`** (gitignored):
```env
VITE_SUPABASE_URL=https://xxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOi...
```

**Vite Config** (`vite.config.js`):
```javascript
// Already configured, no changes needed
// Vite auto-loads .env.local
```

**Access in Code**:
```javascript
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY
```

---

### 3. Database Migrations (SQL)

**Run in Supabase SQL Editor** (Dashboard → SQL Editor → New Query):

**Migration 1: Core Tables**
```sql
-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create orgs table
CREATE TABLE orgs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  industry TEXT CHECK (industry IN ('trader', 'tailor', 'service')),
  owner_id UUID NOT NULL REFERENCES auth.users(id),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  deleted_at TIMESTAMPTZ
);

CREATE INDEX idx_orgs_owner ON orgs(owner_id);

-- Create org_members table
CREATE TABLE org_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id UUID NOT NULL REFERENCES orgs(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('owner', 'admin', 'cashier', 'viewer')),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(org_id, user_id)
);

CREATE INDEX idx_org_members_user ON org_members(user_id);
CREATE INDEX idx_org_members_org ON org_members(org_id);

-- Create org_invites table
CREATE TABLE org_invites (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id UUID NOT NULL REFERENCES orgs(id) ON DELETE CASCADE,
  code TEXT NOT NULL UNIQUE,
  role TEXT NOT NULL CHECK (role IN ('admin', 'cashier', 'viewer')),
  email TEXT,
  created_by UUID NOT NULL REFERENCES auth.users(id),
  created_at TIMESTAMPTZ DEFAULT now(),
  expires_at TIMESTAMPTZ NOT NULL,
  used_at TIMESTAMPTZ,
  used_by UUID REFERENCES auth.users(id)
);

CREATE INDEX idx_org_invites_code ON org_invites(code) WHERE used_at IS NULL;
CREATE INDEX idx_org_invites_org ON org_invites(org_id);

-- Create profiles table
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Auto-create profile on user signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, full_name)
  VALUES (NEW.id, NEW.raw_user_meta_data->>'full_name');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();
```

**Migration 2: Domain Tables** (accounts, categories, parties, transactions, work_items, products, stock_moves)

*See Section B "Data Model" for full CREATE TABLE statements*

**Migration 3: RLS Policies**

*See Section C "Security Model" for full RLS policy statements*

---

### 4. Helper Functions

**Run after tables are created**:
```sql
-- Check if user is member of org
CREATE OR REPLACE FUNCTION user_is_org_member(org_uuid UUID)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM org_members
    WHERE org_id = org_uuid
      AND user_id = auth.uid()
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Get user's role in org
CREATE OR REPLACE FUNCTION user_org_role(org_uuid UUID)
RETURNS TEXT AS $$
BEGIN
  RETURN (
    SELECT role FROM org_members
    WHERE org_id = org_uuid
      AND user_id = auth.uid()
    LIMIT 1
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply updated_at trigger to all tables
CREATE TRIGGER update_orgs_updated_at BEFORE UPDATE ON orgs
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_accounts_updated_at BEFORE UPDATE ON accounts
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Repeat for all domain tables...
```

---

### 5. Seed Data (Dev Mode)

**Optional test data** (run in SQL Editor):
```sql
-- Create test user (use Supabase Auth UI to sign up first, then get user_id)
-- Assume user_id = '00000000-0000-0000-0000-000000000001'

-- Create test org
INSERT INTO orgs (id, name, industry, owner_id)
VALUES (
  '10000000-0000-0000-0000-000000000001',
  'Test Boutique',
  'trader',
  '00000000-0000-0000-0000-000000000001'
);

-- Add owner to org_members
INSERT INTO org_members (org_id, user_id, role)
VALUES (
  '10000000-0000-0000-0000-000000000001',
  '00000000-0000-0000-0000-000000000001',
  'owner'
);

-- Seed default accounts
INSERT INTO accounts (org_id, name, type, created_by, updated_by)
VALUES
  ('10000000-0000-0000-0000-000000000001', 'Cash', 'cash', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001'),
  ('10000000-0000-0000-0000-000000000001', 'MoMo', 'momo', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001');

-- Seed default categories
INSERT INTO categories (org_id, name, type, created_by, updated_by)
VALUES
  ('10000000-0000-0000-0000-000000000001', 'Sales', 'income', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001'),
  ('10000000-0000-0000-0000-000000000001', 'Rent', 'expense', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001');
```

---

### 6. Supabase Client Setup (Frontend)

**Install Supabase Client**:
```bash
npm install @supabase/supabase-js
```

**Create Client** (`src/lib/supabase.js`):
```javascript
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
  realtime: {
    params: {
      eventsPerSecond: 10, // rate limit for Realtime
    },
  },
})
```

**Usage in Components**:
```javascript
import { supabase } from '@/lib/supabase'

// Sign up
const { data, error } = await supabase.auth.signUp({
  email: 'user@example.com',
  password: 'securepassword',
  options: {
    data: { full_name: 'John Doe' }
  }
})

// Login
const { data, error } = await supabase.auth.signInWithPassword({
  email: 'user@example.com',
  password: 'securepassword',
})

// Get current user
const { data: { user } } = await supabase.auth.getUser()

// Logout
await supabase.auth.signOut()
```

---

### 7. Verification Checklist

**Before deployment**:
- [ ] All tables have RLS enabled (`ALTER TABLE ... ENABLE ROW LEVEL SECURITY`)
- [ ] All policies tested (try accessing other org's data → should fail)
- [ ] Invite codes expire after 7 days (check `expires_at`)
- [ ] `updated_at` triggers exist on all tables
- [ ] Auth email templates configured (Supabase → Auth → Email Templates)
- [ ] Test with 2 users in same org (see each other's data)
- [ ] Test with user in Org A trying to access Org B data (should fail)

---

## Next Steps

**Implementation Order**:
1. **Backend**: Run migrations, enable RLS, test policies
2. **Auth UI**: Login/Signup screens, org creation/join
3. **IndexedDB**: Dexie setup, local tables, namespace by org_id
4. **Outbox**: Write to outbox on all mutations
5. **Sync Worker**: Push/pull logic, conflict resolution
6. **Realtime** (optional): Subscribe to org changes
7. **QA**: Test offline, multi-user, conflicts, role permissions

**See**:
- `TODO.md` for task checklist
- `QA_SYNC_CHECKLIST.md` for manual test scripts
- `SECURITY_RLS_CHECKLIST.md` for RLS verification steps

---

**END OF SPEC v2**
