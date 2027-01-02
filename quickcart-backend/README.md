# QuickCart Backend

Java Spring Boot REST API for the QuickCart Android application.

## Current foundation

- Spring Boot 4.2.1, Java 21.
- PostgreSQL 17 for local development.
- Flyway migration `V1__initial_schema.sql` creates the first shared data model.
- `GET /api/v1/health` exposes service health.
- The original Java source audit is in `../docs/quickcart-java-source-audit.md`.

## Start PostgreSQL locally

From this directory:

```powershell
docker compose up -d
```

The compose file uses a local-only development password. Do not reuse it outside development.

## Run the API

Install JDK 21 and Maven 3.6.3 or later, then run:

```powershell
mvn spring-boot:run
```

The first startup runs the Flyway schema migration against the local PostgreSQL database.

Health endpoint:

```
http://localhost:8080/api/v1/health
```

For a different database, set `QUICKCART_DB_URL`, `QUICKCART_DB_USER`, and `QUICKCART_DB_PASSWORD` as environment variables. Never commit production credentials.

## Responsibilities being implemented

- Authentication and role-based authorization
- Shared catalogue and inventory
- Transaction-safe checkout and order history
- Customer wallet and business credit ledgers
- Product promotions, expiry checks, and reporting
- Idempotent offline-operation synchronization
- Audit events and receipt data

The schema is a starting point, not a production-ready deployment. API domain services, security, transactional checkout, sync conflict handling, and automated integration tests are still to be implemented.
