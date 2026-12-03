# ParkPulse — Java rebuild (Spring Boot 3.4 / Java 21)

Amusement park operations: staff login (JWT, 3 roles), customers with RFID wristband wallets,
ticket + food-court POS with promo codes and loyalty points, rides & maintenance, staff shifts,
role-scoped dashboards, audit log. REST API + Swagger UI.

## Run (no database needed)
```bash
mvn spring-boot:run -Dspring-boot.run.profiles=dev
# Guest portal: http://localhost:8080/#/
# Staff console: http://localhost:8080/#/staff
# Swagger UI: http://localhost:8080/swagger-ui.html
```
The web UI (`src/main/resources/static`, Pulse dark-cyan design with light/dark toggle) is served by Spring Boot itself, so there is nothing else to start.
Demo staff (password `Pass@1234`): `omar.manager@parkpulse.com`, `khaled.cashier@parkpulse.com`, `ahmed.operator@parkpulse.com`.

## Run with PostgreSQL
```bash
cp .env.example .env     # set DB_PASSWORD and JWT_SECRET (>= 32 chars)
docker compose up -d
export $(grep -v '^#' .env | xargs)
mvn spring-boot:run
```
No staff accounts exist in production until you insert them (the demo seeder is dev/test only).

## Test
```bash
mvn test
```

## What was wrong in the original project (and what changed)
| # | Problem in the old code | Fix |
|---|---|---|
| 1 | Repo had no Java at all: only `park_web/` (TypeScript) + Java hidden in a `.tar.gz` backup. README described a stack that wasn't in the repo. | Standalone Maven project. |
| 2 | `RideAndStaffService` used `Role` without importing it -> **did not compile**. | Rewritten; split into Ride/Staff/Dashboard services. |
| 3 | README "dev" profile (H2) did not exist; H2 was test-scope only. | `application-dev.yml` + H2 runtime dependency. |
| 4 | Startup hook reset **every user's password to `Pass@1234` on every boot**, in all environments. Hard-coded DB password and JWT secret defaults. | Demo seeder only in dev/test and only on an empty table; DB password and JWT secret are required (JWT >= 32 bytes). |
| 5 | Tables `tickets`, `food_orders`, `food_order_items` were never written: you couldn't tell what was sold. | Entities + persisted on every sale. |
| 6 | No `@Version` (README claimed optimistic locking) -> two simultaneous purchases could spend the same balance. | `@Version` on `Customer`, HTTP 409 on conflict. |
| 7 | 100% promo -> `net_amount > 0` CHECK violated -> HTTP 500. | Constraint is `>= 0`; free tickets work. |
| 8 | "Total revenue" summed top-ups too, so wristband sales were counted twice. | `totalRevenue` = tickets + food; top-ups reported separately as `walletTopUps`. |
| 9 | Initial deposit at registration created no transaction. | Recorded as a CASH top-up. |
| 10 | `myTransactionsCount` actually counted audit-log rows; `activeStaffCount` counted all staff. | Transactions now store `staff_email`; `onDutyStaffCount` counts ON_DUTY. |
| 11 | Missing/invalid token returned 403, not the RFC 7807 401 the README promised. `X-Request-Id` was never implemented. | Entry point + denied handler return ProblemDetail; `RequestIdFilter` added. |
| 12 | Any logged-in user (even ride operators) could list customer phones/emails/balances. | `GET /customers` limited to MANAGER, CASHIER. |
| 13 | Error text used the JVM default locale (Arabic digits on an Arabic JVM). | `Locale.ROOT`. |
| 14 | `/menu` returned JPA entities directly. | `MenuItemResponse` DTO. |

New: public read-only endpoints for the guest portal: `GET /api/v1/public/rides`, `/public/menu`, `/public/tickets/quote`.

New: `GET /api/v1/pos/tickets/quote?passType=REGULAR&promoCode=SUMMER20` (live price preview).

## Layout
`core/` framework-free money rules (`PricingRules`, `Wallet`) · `domain/` JPA entities · `service/` business logic ·
`controller/` REST · `config/` security, JWT, request-id, OpenAPI, demo seeder · `db/migration/` Flyway.
