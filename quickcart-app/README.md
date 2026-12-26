# QuickCart browser prototype

This is the first browser-based implementation of the QuickCart Java console project. It is intentionally built without a database or backend so the customer and staff workflows can be tried before we design persistence and deployment architecture.

## Open the app

From the portfolio, open **QuickCart → Launch QuickCart demo**. The application entry point is `index.html`.

## Demo accounts

| Name | Role | Demo ID |
|---|---|---:|
| Khalid | Customer | 1000 |
| Sara | Customer | 1001 |
| Ahmed | Employee | 1002 |
| Mona | Business Customer (TechCorp) | 1003 |

No passwords are used in this prototype. These IDs are demo selectors, not authentication.

## Implemented workflows

### Customer
- Browse and search the seeded catalogue; filter by product category.
- Add products, change quantities, and remove cart lines.
- Cart capacity is 10 units, matching the Java cart.
- Calculate subtotal, product-specific delivery, 15% VAT and total.
- Preview an estimated monthly installment based on subtotal.
- Checkout with stock and expiry checks, wallet/credit checks, stock reduction and order creation.
- View order history and a receipt; download the receipt as a text file.
- Add wallet funds.

### Business customer
- Uses the same shopping and checkout flow.
- Purchases consume the account's available credit.
- Repayments reduce outstanding credit and cannot exceed the amount owed.

### Employee
- View and search inventory.
- Restock existing products and add catalogue products for all five Java product types.
- View the low-stock report (fewer than 5 units).
- Apply a promotion to Discountable product types with a 50% maximum.
- Audit expiry and refrigeration information for perishable products.
- View units sold and revenue grouped by category.

## Business rules carried over

- SAR currency and 15% VAT.
- Delivery fees: Electronics SAR 25; Smartphones SAR 40; Clothing SAR 5; Grocery SAR 2 × listed weight; Dairy SAR 8 when refrigeration is required, otherwise SAR 0.
- Discountable types: Electronics, Smartphones, Clothing and Dairy Products; maximum discount 50%.
- Checkout validates the cart before deducting funds or changing stock.
- Expired perishable products cannot be added to a cart or checked out.
- Order lines keep a snapshot of product name, category and unit price.

## Browser storage and reset

Demo data is saved in `localStorage` in the current browser. It is not shared across browsers, devices or users. Use **Reset demo data** in the sidebar to restore the original catalogue, balances and order history.

The catalogue includes the Java sample products. Based on the current date, Fresh Milk and Yogurt Cup have expired dates and are intentionally unavailable for purchase.

## Verification performed

- Java source: all 33 `.java` files compiled successfully with `javac`.
- Browser app JavaScript: syntax compilation passed.
- 10 model-level smoke checks passed, covering seeded accounts/catalogue, wallet balance, cart additions, subtotal/delivery/VAT, successful checkout, wallet deduction, failed checkout without stock mutation, expiry detection, discount eligibility and product-specific delivery fees.

These are prototype-level checks, not a full browser/device accessibility or security audit.

## Intentionally deferred

- Shared database and persistent server-side inventory/orders.
- Real authentication, password reset and role authorization.
- Real payment gateway and secure transaction processing.
- Multi-user concurrency, audit logs and production deployment.

GitHub Pages serves static files only. A backend and database will be needed before QuickCart can be used as a real multi-user store.
