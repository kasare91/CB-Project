# Security & Privacy QA Checklist

Treat the security and privacy acceptance criteria in SPEC v1 as mandatory regression tests. Run through the automated checks and manual flows below before every release.

## Legend

- **Auto** – covered by scripts/automation (include command).
- **Manual** – verify via UI following the described steps.

## App Lock (AC-L1 – AC-L5)

| AC | Expectation | Verification |
| --- | --- | --- |
| AC-L1 | Lock screen hides data when App Lock is enabled. | Manual → Settings ▸ Security ▸ Enable App Lock ▸ Reload tab – lock screen appears before data loads. |
| AC-L2 | Auto-lock after inactivity (default 2 min). | Manual → Enable App Lock → Wait configured minutes without interaction → lock screen appears. Repeat after changing timer. |
| AC-L3 | Lock on tab switch/background. | Manual → Enable App Lock → switch to another tab for ≥5s → return → lock screen shown. |
| AC-L4 | Wrong PIN rejected. | Manual → On lock screen enter invalid PIN → error message, data still hidden. |
| AC-L5 | Disabling App Lock requires PIN. | Manual → Settings ▸ Security ▸ “Disable App Lock” → enter correct PIN → lock toggles off; incorrect PIN leaves lock enabled. |

## Optional Encryption / Encrypted Exports (AC-E1 – AC-E5)

| AC | Expectation | Verification |
| --- | --- | --- |
| AC-E1 | Backups can be encrypted (ciphertext unreadable). | Manual → Settings ▸ Data Management ▸ Export backup → leave “Encrypt” enabled → resulting file contains AES-GCM payload (no plaintext names). |
| AC-E2 | Encrypted backups require passphrase. | Manual → Import encrypted file → prompted for passphrase → wrong passphrase rejected. |
| AC-E3 | Wrong passphrase fails gracefully. | Manual → In decrypt prompt enter wrong value → error message, no crash. |
| AC-E4 | Encrypted backup restores with correct passphrase. | Manual → Import encrypted file → enter correct passphrase → pre-import summary displays, restore succeeds. |
| AC-E5 | Disabling encrypted exports is explicit. | Manual → Settings ▸ Security ▸ toggle “Use encrypted exports by default” OFF → export warns user before plaintext backup. |

> **Note:** LocalStorage remains plaintext as documented in Settings ▸ Privacy. App Lock + encrypted exports satisfy the SPEC fallback clause.

## Import / Restore Safety (AC-I1 – AC-I5)

| AC | Expectation | Verification |
| --- | --- | --- |
| AC-I1 | Invalid JSON rejected without state change. | Manual → Import malformed JSON → error toast, reload shows unchanged data. |
| AC-I2 | Version/schema validation. | Manual → Import file missing required keys → error lists missing sections. |
| AC-I3 | Pre-import summary with counts/date ranges. | Manual → Import valid backup → modal shows record counts and earliest/latest dates. |
| AC-I4 | Automatic rollback snapshot. | Manual → Import backup → “Rollback snapshot saved” banner appears with restore button. |
| AC-I5 | Restore failure reverts to snapshot. | Manual → After taking snapshot, deliberately import invalid file → error shown; use “Restore previous snapshot” to confirm prior state returns. |

## Audit Trail & Delete Safety (AC-A1 – AC-A4)

| AC | Expectation | Verification |
| --- | --- | --- |
| AC-A1 | Updates refresh `updatedAt`. | Manual → Edit transaction/work item, then inspect exported JSON to confirm timestamps updated. |
| AC-A2 | Parties with linked records cannot be deleted. | Manual → Attempt to delete party that has transactions/work items → deletion blocked with warning. |
| AC-A3 | Soft-deleted records hidden from UI but present in backups. | Manual → Delete product/work item → list no longer shows it; export backup → confirm record flagged with `isDeleted: true`. |
| AC-A4 | (Period lock – optional) Currently deferred. Documented in Settings ▸ Privacy. |

## XSS / Unsafe Rendering (AC-X1 – AC-X4)

| AC | Expectation | Verification |
| --- | --- | --- |
| AC-X1 & AC-X2 | No `dangerouslySetInnerHTML`; user strings rendered as text. | Auto → `yarn security:scan` (fails on forbidden patterns). |
| AC-X3 | No executable HTML stored in state. | Manual review → Inspect exports to confirm notes/descriptions remain plain strings. |
| AC-X4 | Build step/CI catches forbidden patterns. | Auto → `yarn security:scan` (document command in release checklist). |

## Privacy Disclosures (AC-P1 – AC-P3)

| AC | Expectation | Verification |
| --- | --- | --- |
| AC-P1 | Settings ▸ Privacy section explains local storage + limitations. | Manual → Navigate to Settings page, confirm Privacy card text matches SPEC. |
| AC-P2 | App runs with analytics disabled. | Manual review → no analytics dependencies; confirm no network calls in devtools. |
| AC-P3 | Export flow warns about sensitive data. | Manual → Settings ▸ Data Management ▸ disable encryption then export → warning modal appears before plaintext backup. |

## Security Smoke Tests (AC-T1)

Run the following before every release on desktop Chrome and one mobile browser:

1. Enable App Lock → reload, idle lock, background lock, wrong PIN, disable with correct PIN.
2. Encrypt backup → download → decrypt & restore → verify data.
3. Import invalid JSON → ensure rejection and rollback snapshot unaffected.
4. Restore rollback snapshot after a failed import.
5. `yarn lint && yarn security:scan` → ensure no unsafe patterns.
6. Manual spot-check UI renders (transactions, party/work item detail) to confirm no HTML injection.

Document results (pass/fail, tester, date) in release notes or your QA log. This file serves as the authoritative checklist; update it when SPEC security requirements evolve.
