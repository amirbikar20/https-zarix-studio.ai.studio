# ZARIX Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. Only the verified store owner (`amirbikar20@gmail.com` with `email_verified == true` OR a UID present in `/admins/{uid}`) passes `isAdmin()`.
2. Public guests may only read non-PII storefront data: `/storeConfig/main`, `/products/{productId}`, and `/coupons/{couponId}`.
3. No non-admin user can ever create, update, or delete `/storeConfig`, `/products`, `/coupons`, or `/admins`.
4. Every customer profile (`/users/{userId}`), order (`/orders/{orderId}`), and ticket (`/tickets/{ticketId}`) strictly isolates PII to the owning UID (`request.auth.uid`) and `isAdmin()`.
5. All writes require `email_verified == true`, valid ID format (`^[a-zA-Z0-9_\-]+$`), strict `hasAll`/`hasOnly` keys, bounded string and array sizes, and server timestamps (`request.time`).
6. Non-admins cannot escalate `points`, inject `ownerReply`, spoof `customerUid`, or alter order `status` beyond initial `'در انتظار بررسی'`.

## 2. Dirty Dozen Attack Payloads (Must Return PERMISSION_DENIED)
1. **Unverified Admin Email Spoof**: `{ email: "amirbikar20@gmail.com", email_verified: false }` attempting `update /storeConfig/main`.
2. **Non-Admin Product Price Tamper**: Verified customer modifying `/products/mob-magsafe-case` price to `1`.
3. **Self-Assigned Admin**: Customer creating `/admins/{theirUid}` with `{ email: "attacker@example.com" }`.
4. **Shadow Ghost Field on Profile**: Customer updating `/users/{uid}` with `{ isAdmin: true, fullName: "Test" }`.
5. **Loyalty Points Tampering**: Customer updating `/users/{uid}` with `{ points: 99999 }`.
6. **Cross-User Order Scraping**: Customer A issuing `list /orders` without `where('customerUid', '==', uidA)` or `get /orders/orderOfB`.
7. **Order Status Jump on Create**: Customer creating an order with `status: "تحویل شده"` instead of `"در انتظار بررسی"`.
8. **Ticket Reply Injection**: Customer creating a ticket with `ownerReply: "Free refund approved"`.
9. **Spoofed Ticket Owner UID**: Customer A creating a ticket with `customerUid: "uidOfB"`.
10. **Forged Timestamp**: Customer creating a ticket with `createdAt: "2020-01-01T00:00:00Z"` instead of `request.time`.
11. **ID Poisoning**: Creating a document with ID `"../../bad!id"` or > 128 characters.
12. **Array / Payload Exhaustion**: Submitting a profile with > 10 addresses or a ticket body > 3000 characters.

## 3. Verification
All 12 attack vectors are enforced directly by `firestore.rules` and verified via `@firebase/eslint-plugin-security-rules`.
