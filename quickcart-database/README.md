# QuickCart Database

This folder will contain PostgreSQL migrations, schema documentation, seed data for development, and database test fixtures.

Core design principles:

- Store money as fixed-precision decimal values.
- Keep stock balances backed by an append-only inventory movement history.
- Preserve order-line price and product snapshots.
- Record wallet and credit changes in ledgers.
- Use database transactions and unique idempotency keys for checkout and offline sync.
- Keep audit records for sensitive employee and inventory actions.

No production credentials or real customer data belong in this repository.
