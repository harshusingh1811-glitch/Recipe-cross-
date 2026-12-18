# Security Specification & Hardened Rules Plan

## 1. Data Invariants
1. **Owner-Isolated Profile & PII**: A `/users/{userId}` document contains PII (`email`) and personal state (`favoriteRecipeIds`, `likedRecipeIds`, `pantryIngredients`, `darkMode`, `dietaryFilter`). Only the verified authenticated owner (`request.auth.uid == userId`) can `get`, `create`, `update`, or `delete` their own document. Blanket `list` on `/users` is denied.
2. **Feedback Author Integrity**: A `/feedback/{feedbackId}` document cannot exist without a verified `authorUid == request.auth.uid`, a valid `recipeId` matching `^[a-zA-Z0-9_\-]+$`, an integer/number `rating` in `[1, 5]`, a bounded `comment` (`2..600` chars), and server timestamps `createdAt == request.time` / `updatedAt == request.time`.
3. **Immutable Ownership & Creation Time**: On updates to `/users/{userId}`, `uid` cannot change. On updates to `/feedback/{feedbackId}`, `authorUid`, `recipeId`, and `createdAt` are immutable.
4. **No Shadow Fields or Unbounded Arrays**: Every document enforces strict `keys().hasAll(...) && keys().hasOnly(...)` on `create`, `affectedKeys().hasOnly(...)` on `update`, and explicit array `.size()` caps (`<= 100` for favorites/likes, `<= 60` for pantry).

## 2. The "Dirty Dozen" Payloads
1. **Identity Spoofing on Feedback Create**: User A sends `authorUid: "user_B"` -> `PERMISSION_DENIED`.
2. **Cross-User Profile Read**: User A attempts `get(/users/user_B)` -> `PERMISSION_DENIED`.
3. **Blanket User List Scraping**: User A attempts `list(/users)` -> `PERMISSION_DENIED`.
4. **Shadow Field Injection on Profile**: User A adds `isAdmin: true` to `/users/user_A` -> `PERMISSION_DENIED`.
5. **Shadow Field Injection on Feedback**: User A adds `verifiedChef: true` to `/feedback/fb_1` -> `PERMISSION_DENIED`.
6. **ID Poisoning**: Write to `/feedback/` with 500-char ID or invalid characters (`../hack`) -> `PERMISSION_DENIED`.
7. **Rating Out of Range**: Feedback with `rating: 99` or `rating: 0` -> `PERMISSION_DENIED`.
8. **Comment Resource Exhaustion**: Feedback with 5,000-character `comment` -> `PERMISSION_DENIED`.
9. **Client-Spoofed Timestamp**: Feedback create with `createdAt: "2020-01-01T00:00:00Z"` instead of `request.time` -> `PERMISSION_DENIED`.
10. **Pantry Array Overflow**: Profile update with 200 pantry items -> `PERMISSION_DENIED`.
11. **Unverified Email Write**: Auth token with `email_verified: false` attempting write -> `PERMISSION_DENIED`.
12. **Mutating Another User's Feedback**: User B attempts `update` or `delete` on User A's feedback doc -> `PERMISSION_DENIED`.
