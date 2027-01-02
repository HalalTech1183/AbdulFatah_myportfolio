# QuickCart Backend

This folder is reserved for the Java Spring Boot API and server-side business rules.

## Responsibilities

- Authentication and role-based authorization
- Shared catalogue and inventory
- Transaction-safe checkout and order history
- Customer wallet and business credit ledgers
- Product promotions, expiry checks, and reporting
- Idempotent offline-operation synchronization
- Audit events and receipt data

PostgreSQL is the authoritative store. The backend must validate prices, stock, expiry, and account limits; the Android client is never trusted to submit final totals or stock balances.

The original Java domain classes and test suite will be reviewed before implementation so existing behavior is preserved where appropriate.
