# DANKO GYM Security Specification (Phase 0)

## 1. Data Invariants
1. **No Self-Assigned Admin Privileges**: A user creating `users/{userId}` can only create with `role == 'member'`. Admin privileges come exclusively from verified bootstrap email (`hermidesm05@gmail.com` with `email_verified == true`) or existence of `/admins/{request.auth.uid}`.
2. **PII Isolation**: `users/{userId}` contains `email` and `phone`. Only `isOwner(userId)` or `isAdmin()` may read a user document; `list` on `/users` is restricted strictly to `isAdmin()`.
3. **Scoped Tasks & Diets**: Members may only read/list `tasks` and `diets` where `resource.data.clientUid == request.auth.uid`. Members may only update `['status', 'updatedAt']` on their own tasks and cannot alter `clientUid`, `title`, or `assignedBy`.
4. **Scoped Workouts**: Members may create/read/update/delete `workouts` strictly where `userId == request.auth.uid`.
5. **Members-Only Store & Payment Integrity**: Unauthenticated users cannot read `products`, `orders`, or `payments`. Store orders on create must have `userId == request.auth.uid`, `status == 'paid'`, `items.size() >= 1 && items.size() <= 20`, and `totalUsd > 0`. Payments cannot be deleted by clients.
6. **Temporal & Structural Integrity**: All `createdAt` / `updatedAt` timestamps must match `request.time`. All string fields enforce `.size()` bounds. No shadow/ghost keys allowed (`keys().hasOnly(...)`).

## 2. Dirty Dozen Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Privilege Escalation on Signup**: `POST /users/{uid}` with `{ "role": "admin" }` by non-admin.
2. **Shadow Field Injection on Profile**: `POST /users/{uid}` with `{ "isVerified": true, "freeVip": true }`.
3. **Cross-User PII Read**: Non-admin user A reads `/users/{userB}`.
4. **Unverified Email Spoof**: User with email `hermidesm05@gmail.com` and `email_verified: false` tries to list `/users`.
5. **Unauthenticated Store Scraping**: Anonymous visitor lists `/products`.
6. **Task Hijack**: Member A creates a task in `/tasks/{id}` for Member B.
7. **Task Field Tampering**: Member A updates `title` or `clientUid` on an assigned task instead of only `status`.
8. **Diet Manipulation**: Member A creates or modifies `/diets/{id}` directly.
9. **Cross-User Workout Deletion**: Member A deletes Member B's workout in `/workouts/{id}`.
10. **Free Order / Negative Total Exploit**: Member creates `/orders/{id}` with `totalUsd: -50` or `status: 'delivered'`.
11. **Oversized ID Poisoning**: Document creation with a 300-character ID or invalid characters (`../admin`).
12. **Payment Ledger Deletion**: Member attempts to delete a record in `/payments/{id}`.
