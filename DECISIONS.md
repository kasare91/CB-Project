# DECISIONS

## 2025-02-15

1. **Payment direction metadata** – SPEC v1 allows the `payment` transaction type to represent both incoming customer payments and outgoing supplier settlements. To keep all stored amounts positive (per PRD) while still computing account balances accurately, every payment transaction will include a `direction` flag (`'in' | 'out'`). Reducer logic will set this automatically based on party context so downstream selectors can stay pure.
2. **Inventory navigation visibility** – The Inventory route is rendered only when `settings.inventoryEnabled` is `true`. This keeps the UI aligned with template selection (Trader vs Tailor/Service) without duplicating routing logic.
3. **Quick Add placeholder** – SPEC requires a global “Quick Add” affordance. Until the CRUD modals land (Milestones 3-5), the floating button opens a disabled menu that documents the planned actions. This preserves the affordance without misleading users into thinking the flows already exist.
4. **Template toggle behaviour** – Changing the business template in Settings automatically syncs `settings.inventoryEnabled` (true for Trader, false otherwise) because inventory should only show when the template supports it. A blocking confirm dialog outlines the potential impact per SPEC.
5. **Transfer storage & editing** – Transfers persist as two separate `transaction` records per SPEC, but each record now carries a `direction` flag (`'out'` or `'in'`). This makes account filters, amount coloring, and edit flows deterministic. Editing an existing transaction keeps its type locked to avoid corrupting linked records.
