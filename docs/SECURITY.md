## Scope and Security Posture

This MVP is an offline-first, no-backend record-keeping app that stores data locally (LocalStorage). Security is designed to protect against casual access, accidental loss, and routine misuse, while acknowledging that a purely client-side app cannot fully protect data on a compromised device.

Protects against (in scope):

Someone casually opening the app on a shared device

Accidental edits/deletes and “silent” tampering

Data loss from browser cache clearing or phone/laptop change (via backups)

Malicious or corrupted backup imports

Accidental exposure via exports (by offering optional encryption)

## Implemented Controls (Milestone 13)

- **App Lock (PIN + auto-lock):** Optional 4–8 digit PIN, auto-lock timer (1–30 minutes), and lock-on-tab-hide to keep ledgers hidden on shared devices. Disabling or changing the PIN requires the existing PIN. Lock screen allows a full workspace reset if the PIN is lost.
- **Encrypted backups:** Full backup exports can be encrypted with AES‑GCM + PBKDF2 passphrases. Encryption is the default when exporting (configurable in Settings → Security).
- **Import validation + rollback:** Backups are schema-validated, reference-checked, and summarised (record counts + date ranges) before restore. Every import automatically creates a rollback snapshot that can be restored from Settings.
- **Soft delete & deletion guards:** Parties, work items, and products are soft deleted, blocked from deletion when referenced, and kept in backups for audit purposes.
- **Privacy disclosures:** Settings → Privacy explains that data is local-only, that exports may contain sensitive information, and that App Lock/encrypted exports are available. LocalStorage encryption is documented as a roadmap item.

Not fully protectable (out of scope):

Malware, rooted/jailbroken devices, or an attacker with full OS access

Anyone with direct access to the browser profile and developer tools

Advanced reverse engineering of the frontend bundle

## Privacy Disclosures (User-Facing)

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
