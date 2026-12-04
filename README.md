# ParkPulse (v2.0.0)

**Amusement Park Operations, Point-of-Sale (POS) & RFID Wristband Wallet System**

ParkPulse is a full-stack enterprise application built with **Java 21** and **Spring Boot 3.4.0**, featuring an embedded, zero-dependency Single-Page Application (SPA) written in **Vanilla JavaScript and CSS**. It unifies guest experiences (live ride status, ticketing, food pre-orders, digital E-Passes) with internal park operations (POS checkouts, RFID wristband wallets, ride maintenance gates, and role-based staff governance).

---

## Key Features

### Guest Portal (`#/`, `#/attractions`, `#/tickets`, `#/food`, `#/pass`)
* **Live Park Pulse:** Real-time attraction availability, age/height safety requirements, and daily show schedules.
* **Interactive Ticketing & Promo Quotes:** Live promo code calculation (`SUMMER20`), multi-step pass booking (`REGULAR`, `VIP_FASTPASS`, `FAMILY`), and instant digital **E-Pass** generation.
* **Food Court Pre-Ordering:** Browse food and beverage menus, select pickup time slots, and manage orders locally under **My Pass**.
* **Adaptive UI:** Persistent Dark/Light theme toggle and responsive mobile-first layout.

### Staff Operations Console (`#/staff`)
* **Role-Based Access Control (RBAC):** Tailored workspaces for `MANAGER`, `CASHIER`, and `RIDE_OPERATOR`.
* **POS & RFID Wristband Wallets:** Instant wristband top-ups, ticket issuance, food basket checkouts, and automatic loyalty point accrual (`1 pt / $20` top-ups, `1 pt / $10` tickets, `1 pt / $15` food).
* **Concurrency Protection:** Optimistic locking (`@Version`) on customer wallets prevents double-spending across simultaneous POS terminals.
* **Financial Accuracy & Audit Trail:** Separates true revenue (tickets + food) from prepaid wristband top-up liabilities, while recording every state-mutating action in an immutable `audit_logs` ledger.

---

## Architecture & Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Language & Runtime** | Java 21 (Records, Pattern Matching) |
| **Backend Framework** | Spring Boot 3.4.0 (Web, Data JPA, Security, Validation) |
| **Security & Auth** | Stateless JWT (`jjwt 0.12.6`), BCrypt, RFC 7807 `ProblemDetail` errors |
| **Database & Migrations** | PostgreSQL 16 (Production/Docker), H2 in PostgreSQL Mode (Dev/Test), Flyway |
| **API Documentation** | Springdoc OpenAPI 2.7.0 (Swagger UI) |
| **Frontend** | Embedded SPA (Vanilla ES6+ JavaScript, CSS Custom Properties, Hash Routing) |
| **Testing & QA** | JUnit 5, Mockito, Selenium WebDriver (Firefox E2E) |
---

## Getting Started

### Option 1: Zero-Setup Local Demo (`dev` profile)
Run immediately using the embedded in-memory H2 database (configured in PostgreSQL compatibility mode) with pre-seeded catalog and demo staff accounts:

```bash
mvn spring-boot:run -Dspring-boot.run.profiles=dev
```
Once running, open:
* **Guest Portal:** `http://localhost:8080/#/`
* **Staff Console:** `http://localhost:8080/#/staff`
* **Swagger API Docs:** `http://localhost:8080/swagger-ui.html`

### Option 2: Production / Docker Setup (PostgreSQL 16)

1. Create a `.env` file in the project root (refer to `.env.example`):
```env
DB_NAME=parkpulse
DB_USERNAME=parkpulse_user
DB_PASSWORD=your_secure_db_password
JWT_SECRET=your_256_bit_secret_key_at_least_32_characters_long
```
2. Start PostgreSQL via Docker Compose:
```bash
docker-compose up -d
```
3. Run the Spring Boot application (Flyway will automatically apply `V1` and `V2` migrations):
```bash
mvn spring-boot:run
```
---
## Demo Credentials (`dev` profile)

All demo accounts use the password **`Pass@1234`** (or select a one-click role preset on the `#/staff` login screen):

| Role | Name | Email | Permissions |
| --- | --- | --- | --- |
| **`MANAGER`** | Omar Ali | `omar.manager@parkpulse.com` | Full revenue analytics, staff shifts/stations, ride creation, POS & wallets |
| **`CASHIER`** | Khaled Nabil | `khaled.cashier@parkpulse.com` | Customer registration, wristband top-ups, ticket & food POS |
| **`RIDE_OPERATOR`** | Ahmed Hassan | `ahmed.operator@parkpulse.com` | Ride gate safety rules and maintenance status toggles |

*Sample Promo Code:* **`SUMMER20`** (20% discount on tickets and food orders).
---

## Running Tests
The test suite covers pure domain arithmetic (`PricingRulesTest`), transactional service logic (`PosServiceTest`), and full end-to-end browser workflows via Selenium WebDriver (`GuestPortalSeleniumTest`, `OpsConsoleSeleniumTest`, `ParkPulseSeleniumTest`).

```bash
# Run all unit, integration, and Selenium E2E tests
mvn test
# Run Selenium tests in headless mode (faster execution without GUI windows)
mvn test -Dheadless=true
```
---
## Project Structure
```
parkpulse-java/
├── src/
│   ├── main/
│   │   ├── java/com/parkpulse/
│   │   │   ├── config/          # JWT filter, SecurityConfig, RequestIdFilter, Swagger, DemoDataSeeder
│   │   │   ├── controller/      # REST endpoints (Auth, ParkOperations, Public)
│   │   │   ├── core/            # Framework-free PricingRules & Wallet arithmetic
│   │   │   ├── domain/          # JPA Entities & Enums (Customer, Ride, ParkTransaction, AuditLog, etc.)
│   │   │   ├── dto/             # Java 21 Records with Jakarta Validation
│   │   │   ├── exception/       # GlobalExceptionHandler (RFC 7807 ProblemDetail)
│   │   │   ├── repository/      # Spring Data JPA Repositories
│   │   │   └── service/         # @Transactional business logic & AuditService
│   │   └── resources/
│   │       ├── db/migration/    # Flyway SQL scripts (V1 schema, V2 seed data)
│   │       ├── static/          # Embedded SPA (index.html, style.css, app.js, guest.js, media/)
│   │       ├── application.yml
│   │       └── application-dev.yml
│   └── test/
│       └── java/com/parkpulse/  # JUnit 5, Mockito & Selenium WebDriver test suites
├── target/
├── docker-compose.yml
└── pom.xml
```

---

## Team Members & Acknowledgments

### Developed by **Team Mon** (DEPI / Software Testing Track):
* **Hagar Mahmoud**
* **Menna Habib**
* **Sarah Yusuf**
* **Yara Rabie**

We express our sincere appreciation to our mentor, **Dr. Mina Younan**, for his outstanding supervision, expert feedback, and continuous support throughout the Software Testing Track, and to the **Digital Egypt Pioneers Initiative (DEPI)** for providing this intensive development and QA training path.