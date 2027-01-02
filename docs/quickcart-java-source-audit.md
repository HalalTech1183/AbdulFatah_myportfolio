# QuickCart Java Source Audit

Source reviewed: uploaded `Lab11(2).zip`, under `Lab11/src/`.

## Build verification

- Compiled every `src/*.java` file using `javac -Xlint:all`: successful.
- Compiler emitted seven `serialVersionUID` warnings for checked exception classes; no compilation errors.
- Ran `storeTest`: exited successfully and printed the catalog, user roster, cart calculations, and receipt before/after discount.
- The receipt before and after the 50% shirt discount remained identical, confirming the intended immutable order snapshot behavior in this demonstration.
- The archive contains `out/test/Lab11/QuickCartEdgeTests.class`, but does not contain `tests/QuickCartEdgeTests.java`. The README describes that source file, so the 29 edge-case tests cannot currently be independently recompiled from this ZIP.

## Domain mapping

| Existing Java type | Observed responsibility | Planned server representation |
|---|---|---|
| `Product` | Product identity, name, price, stock, category and availability | Product record plus inventory balance |
| `Electronics` | Warranty and fixed delivery fee; discountable | Product subtype/attributes |
| `Smartphone` | Electronics plus OS and storage | Product subtype/attributes |
| `Clothing` | Size, size check, delivery fee, discount | Product subtype/attributes |
| `Grocery` | Weight and weight-based delivery fee | Product subtype/attributes |
| `DairyProduct` | Grocery plus expiry, refrigeration and discount | Product subtype/attributes |
| `Discountable` | Validates discounts up to 50% | Promotion validation rule |
| `Perishable` | Expiry-date check and refrigeration flag | Expiry and handling attributes |
| `Inventory` | Product collection, add/find, stock and low-stock reporting | Products, inventory balances and inventory movements |
| `ShoppingCart` | Capacity 10; repeated product references represent quantity; subtotal, delivery, VAT and total | Cart and cart lines on client; authoritative quote on server |
| `Shopper` | Shared checkout workflow for customer types | Server checkout service |
| `Payable` | Available funds, pay and add funds | Wallet and credit ledgers |
| `Customer` | Wallet balance and shopping cart | Customer account and wallet ledger |
| `BusinessCustomerRepresentative` | Company, tax ID, credit limit, credit used and repayments | Business account and credit ledger |
| `Employee` | Staff identity and salary/bonus | Employee account and role |
| `Order` | Buyer, item snapshots and subtotal/delivery/VAT/total | Orders and order-line snapshots |
| `OrderLine` | Immutable product name/category/unit-price snapshot | Immutable order-line record |
| `OrderHistory` | Records orders and sales report by category | Orders and aggregate reporting queries |
| `RecieptWriter` | Writes text receipt files | Server-generated receipt data and PDF export |
| `CatalogLoader` | Parses CSV records into product subtypes | Import endpoint/service |
| `StaffMenu` | Inventory, restock, add product, low-stock, promotions, expiry audit, sales report | Employee API and mobile screens |
| `ShoppingMenu` | Browse, cart, installment preview, funds/repayment, checkout, order history | Customer/business API and mobile screens |

## Rules to preserve

- Product IDs start at 5000 in the existing implementation.
- User IDs start at 1000.
- Customer and business shopping carts are created with capacity 10.
- VAT is 15% in `ShoppingCart`.
- The discount validation helper allows values greater than 0 and up to 50%; 0% is not considered a valid promotion in the source.
- Electronics delivery fee is 25 SAR; smartphones add 15 SAR to the electronics fee; clothing is 5 SAR; grocery is 2 SAR per stored kilogram; dairy adds 8 SAR when refrigeration is required.
- `ShoppingCart.addProduct(product, quantity)` stores one product reference per unit rather than a quantity field. Checkout validates aggregate quantities by counting equal product references.
- Checkout checks empty cart and stock availability before calling `pay()`; then reduces stock, creates the order snapshot, records order history and clears the cart.
- Current `OrderLine` stores product name, category and unit price only. Current `Order` stores subtotal, delivery, VAT and total.
- Expired dairy is unavailable for checkout.
- Customer deposits and business repayments must be positive; business repayments cannot exceed outstanding credit.
- The source's receipt currently contains text output and item lines, not PDF/JPG export.

## Migration decisions

The Android client may cache catalogue and permitted read data, but it must not authoritatively set inventory balances or final order totals. The Spring Boot service will re-check stock, expiry, discount, price, VAT, delivery and wallet/credit limits inside a database transaction.

The new backend should use fixed-precision decimal money types, immutable order-line snapshots, append-only stock/financial ledgers, authenticated user/device identity, and idempotency keys for offline retry. These are implementation improvements for a multi-device production system; they are not claims about the current Java console app.
