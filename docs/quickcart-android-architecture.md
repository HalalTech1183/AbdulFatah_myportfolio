# QuickCart Android Architecture

## Goal

Turn QuickCart into an Android-first retail management system for multiple devices, with a redesigned mobile workflow, shared server-side data, and resilient offline operation. The existing GitHub Pages browser prototype in `quickcart-app/` remains unchanged.

## Repository layout

- `quickcart-app/`: existing browser prototype; preserve it.
- `quickcart-mobile/`: Capacitor-based Android client and mobile UI.
- `quickcart-backend/`: Java Spring Boot REST API.
- `quickcart-database/`: PostgreSQL schema, migrations, and database notes.
- `docs/`: architecture, API, security, and release documentation.

## System components

1. **Android client** — redesigned touch-first UI; role-aware navigation; local cache and pending-operation queue.
2. **Local database** — SQLite on device for cached catalogue, inventory view, cart drafts, recent orders, and pending sync operations.
3. **Backend API** — Spring Boot; authentication, authorization, business rules, transactions, reporting, and synchronization.
4. **Central database** — PostgreSQL; authoritative users, products, stock, orders, payments/ledger entries, and audit history.
5. **Synchronization** — retryable, idempotent requests using client-generated operation UUIDs. The server records each accepted operation so retrying after a lost response cannot create a duplicate sale.

## Roles and workflows

- **Customer:** browse/search/filter products, cart, checkout, wallet balance/top-up workflow, order history, and receipt.
- **Business customer:** customer shopping flow plus company identity, credit limit, outstanding credit, and repayments.
- **Employee:** inventory lookup, product creation/editing, restocking, low-stock report, promotions, expiry audit, and sales reports.
- **Administrator (production requirement):** manage staff access, store settings, and audit visibility. This role must be explicitly authorized; it is not a client-side selector.

The old demo IDs are sample data only. Production authentication must not use publicly known demo IDs as proof of identity.

## Offline behavior and consistency

- Cache catalogue and permitted read data locally.
- Allow cart preparation offline.
- Queue supported operations with a UUID, actor, device identifier, creation time, and payload.
- Display queued operations as **Pending sync**, never as confirmed server transactions.
- On reconnection, submit operations in order and retry safely.
- The server validates current stock, expiry, prices, discounts, credit/wallet constraints, and permissions inside database transactions.
- A queued sale can be rejected if another device has already sold the remaining stock. The app must show a clear conflict and let staff/customer revise the cart.
- Never silently overwrite a newer stock quantity with a stale offline value. Inventory adjustments should be recorded as auditable movements (restock, sale, correction, return), not blind client-side replacement.

Offline mode improves continuity but cannot guarantee globally available stock when multiple disconnected devices sell the same item.

## Core transaction rules

- Checkout validates all cart lines and payment/credit eligibility before committing.
- Stock deduction, order creation, order-line snapshots, payment/ledger update, and idempotency record commit atomically.
- Order lines preserve product name, category, unit price, discount, quantity, and tax/fee snapshot so later product edits do not rewrite old receipts.
- Use decimal monetary types in the backend/database; do not use binary floating point for money.
- Expired perishable products cannot be sold.
- Discountable product types retain the 50% maximum unless the business owner changes that rule.
- VAT default is 15%; make tax configuration explicit rather than hard-coding it in every screen.
- Delivery fees remain category/product-rule driven and are calculated by the server.

## Planned API areas

- `/api/auth` — login, refresh, logout, current user.
- `/api/catalogue` — product listing, search, product details.
- `/api/inventory` — stock view, product changes, restock, expiry and low-stock reports.
- `/api/cart/quote` — authoritative price, tax, discount, and delivery quote.
- `/api/orders` — checkout, order details, order history, receipt data.
- `/api/accounts` — customer wallet and business credit/repayment ledger.
- `/api/reports` — sales and category reports.
- `/api/sync` — submit pending offline operations and retrieve sync outcomes.

All write endpoints require authentication, role authorization, validation, audit logging, and appropriate idempotency protection.

## Initial database entities

- `users`, `roles`, `user_roles`, `devices`, `refresh_tokens`
- `products`, `product_categories`, `inventory_balances`, `inventory_movements`
- `orders`, `order_lines`, `payment_transactions`
- `customer_wallets`, `wallet_ledger_entries`
- `business_accounts`, `credit_ledger_entries`
- `promotions`, `audit_events`, `sync_operations`

The exact schema will be refined against the original Java classes and test cases before implementation.

## Delivery sequence

1. Confirm and recover the original Java source project; map domain classes and test behavior.
2. Create the Spring Boot domain/API foundation and PostgreSQL migrations.
3. Build the mobile login, role-based navigation, catalogue, cart, and local database.
4. Implement transactional checkout and receipts.
5. Add employee inventory workflows and business credit.
6. Add offline queue, retry, conflict resolution, and multi-device tests.
7. Run regression tests against the existing 29-case Java test baseline, then add API, database, Android, and synchronization tests.
8. Package and test an Android APK on real devices before production deployment.
