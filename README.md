<div align="center">

<img src="docs/images/logo.png" alt="ParkPulse Logo" width="220" />

# ParkPulse (v2.0.0)

**Amusement Park Operations, Point-of-Sale (POS) & RFID Wristband Wallet System**

*"Keep Your Park Beating."*

[![Project Presentation](https://img.shields.io/badge/Project%20Presentation-View%20Slides-8B5CF6?style=for-the-badge&logo=canva&logoColor=white)](https://canva.link/s6n8wfk7bzcre1l)

[![Java](https://img.shields.io/badge/Java-21-orange?style=for-the-badge&logo=openjdk)](https://openjdk.org/)
[![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.4.0-brightgreen?style=for-the-badge&logo=springboot)](https://spring.io/projects/spring-boot)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-blue?style=for-the-badge&logo=postgresql)](https://www.postgresql.org/)
[![Selenium](https://img.shields.io/badge/Selenium-E2E%20Testing-43B02A?style=for-the-badge&logo=selenium)](https://www.selenium.dev/)
[![DEPI](https://img.shields.io/badge/DEPI-Software%20Testing%20Track-1e3a8a?style=for-the-badge)](https://depi.gov.eg/)

</div>

---

**ParkPulse (v2.0.0)** is a full-stack enterprise application built with **Java 21** and **Spring Boot 3.4.0**, featuring an embedded, zero-dependency Single-Page Application (SPA) written in **Vanilla JavaScript and CSS**. It unifies guest experiences (live ride status, ticketing, food pre-orders, digital E-Passes) with internal park operations (POS checkouts, RFID wristband wallets, ride maintenance gates, and role-based staff governance), accompanied by a multi-layered **Quality Assurance & Testing Portfolio**.

---
## Project Presentation & Resources

- **Presentation Slides (Canva):** https://canva.link/s6n8wfk7bzcre1l
- **Full QA & Graduation Documentation:** `MON_Team_Graduation_Project_Documentation.docx`

---

## Table of Contents

* [1. Key Features](#-1-key-features)
* [2. Live Application Screenshots](#-2-live-application-screenshots)
* [3. System Architecture & Tech Stack](#-3-system-architecture--tech-stack)
* [4. Database Schema](#-4-database-schema)
* [5. Getting Started](#-5-getting-started)
* [6. Demo Credentials (dev profile)](#-6-demo-credentials-dev-profile)
* [7. Running Automated Tests](#-7-running-automated-tests)
* [8. Quality Assurance & Audit Portfolio](#-8-quality-assurance--audit-portfolio)
* [9. Project Structure](#-9-project-structure)
* [10. Team Members & Acknowledgments](#-10-team-members--acknowledgments)

---

## 1. Key Features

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

## 2. Live Application Screenshots

### Guest Portal (`#/`)
| Guest Portal — Dark Theme (`#/`) | Guest Portal — Light Theme (`#/`) |
| :---: | :---: |
| ![Guest Portal Dark](docs/images/guest_portal_dark.png) | ![Guest Portal Light](docs/images/guest_portal_light.png) |
| **Live Attractions & Ride Board (`#/attractions`)** | **Digital E-Pass Booking Confirmation (`#/tickets`)** |
| ![Attractions](docs/images/attractions.png) | ![E-Pass](docs/images/E-pass.png) |
| **Food Court Pre-Order & Pickup Slots (`#/food`)** | **Location Map, Guest Services & Feedback** |
| ![Food Pre-Order](docs/images/food.png) | ![Feedback and Map](docs/images/feedback_part.png) |

### Staff Operations Console (`#/staff`)
| Staff Sign-In & Role Presets (`#/staff`) | Manager Operations Overview & Revenue Mix |
| :---: | :---: |
| ![Staff Login](docs/images/staff_loginPage.png) | ![Operations Overview](docs/images/operationsOverview.png) |

<div align="center">

| Staff Shifts, Station Assignments & Menu Governance |
| :---: |
| ![Staff and Catalog Governance](docs/images/governance.png) |

</div>

## 3. System Architecture & Tech Stack

The backend follows a clean **Layered Architecture** while isolating financial calculations and loyalty point rules into a framework-free **Pure Domain Core** (`com.parkpulse.core`):

```text
[ Browser SPA (app.js & guest.js) ]
         │  REST API (JSON + Bearer JWT + X-Request-Id)
         ▼
[ Security & Filters (RequestIdFilter ──► JwtAuthFilter ──► SecurityConfig) ]
         │
         ▼
[ Web / API Layer (AuthController, ParkOperationsController, PublicController) ]
         │  Immutable DTOs (Java 21 Records + Jakarta Validation)
         ▼
[ Service Layer (@Transactional: PosService, CustomerService, RideService, DashboardService, AuditService) ]
         │
         ├──► [ Framework-Free Domain Core (PricingRules, Wallet) ]
         │
         ▼
[ Persistence Layer (Spring Data JPA) ] ──► [ Flyway Migrations ] ──► [ PostgreSQL 16 / H2 ]
```

### Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Language & Runtime** | Java 21 (Records, Pattern Matching) |
| **Backend Framework** | Spring Boot 3.4.0 (Web, Data JPA, Security, Validation) |
| **Security & Auth** | Stateless JWT (`jjwt 0.12.6`), BCrypt, RFC 7807 `ProblemDetail` errors, `RequestIdFilter` (MDC) |
| **Database & Migrations** | PostgreSQL 16 (Production/Docker), H2 in PostgreSQL Mode (Dev/Test), Flyway |
| **API Documentation** | Springdoc OpenAPI 2.7.0 (Swagger UI) |
| **Frontend** | Embedded SPA (Vanilla ES6+ JavaScript, CSS Custom Properties, Hash Routing) |
| **Testing & QA** | JUnit 5, Mockito, Selenium WebDriver (Firefox E2E), Postman, SQL |

---

## 4. Database Schema

Managed deterministically via **Flyway Migrations** (`V1` schema + `V2` catalog seed data) across **9 normalized tables**:

| Table | Entity | Core Responsibility & Engineering Highlights |
| :--- | :--- | :--- |
| `users` | `StaffUser` | Staff credentials, RBAC roles, duty shifts (`ON_DUTY` / `OFF_DUTY`), and `assigned_station`. |
| `customers` | `Customer` | Visitor profiles, RFID `wristband_balance`, `loyalty_points`, and `@Version` optimistic lock. |
| `transactions` | `ParkTransaction` | Unified financial ledger recording `TOPUP`, `TICKET`, and `FOOD` events. |
| `tickets` | `Ticket` | Issued passes (`REGULAR` $50, `VIP_FASTPASS` $75, `FAMILY` $160) linked to parent transactions. |
| `food_orders` / `items` | `FoodOrder` | Food court orders and historical line-item pricing with `ON DELETE CASCADE`. |
| `menu_items` | `MenuItem` | Food and beverage catalog (`FOOD`, `DRINK`) with real-time availability flags. |
| `offers` | `Offer` | Promotional discount codes (e.g., `SUMMER20` for 20% off) and active status flags. |
| `rides` | `Ride` | Park attractions, age/height safety thresholds, and `need_maintenance` status flags. |
| `audit_logs` | `AuditLog` | Immutable compliance trail capturing every state-mutating action, actor email, and timestamp. |

---

## 5. Getting Started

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

## 6. Demo Credentials (`dev` profile)

All demo accounts use the password **`Pass@1234`** (or select a one-click role preset on the `#/staff` login screen):

| Role | Name | Email | Permissions |
| :--- | :--- | :--- | :--- |
| **`MANAGER`** | Omar Ali | `omar.manager@parkpulse.com` | Full revenue analytics, staff shifts/stations, ride creation, POS & wallets |
| **`CASHIER`** | Khaled Nabil | `khaled.cashier@parkpulse.com` | Customer registration, wristband top-ups, ticket & food POS |
| **`RIDE_OPERATOR`** | Ahmed Hassan | `ahmed.operator@parkpulse.com` | Ride gate safety rules and maintenance status toggles |

> **Sample Promo Code:** **`SUMMER20`** (20% discount on tickets and food orders).

---

## 7. Running Automated Tests

The test suite covers pure domain arithmetic (`PricingRulesTest`), transactional service logic (`PosServiceTest`), and full end-to-end browser workflows via Selenium WebDriver (`GuestPortalSeleniumTest`, `OpsConsoleSeleniumTest`, `ParkPulseSeleniumTest`).

```bash
# Run all unit, integration, and Selenium E2E tests
mvn test

# Run Selenium tests in headless mode (faster execution without GUI windows)
mvn test -Dheadless=true
```
---

## 8. Quality Assurance & Audit Portfolio

Alongside **ParkPulse**, our graduation portfolio includes multi-layered software testing deliverables documented in `MON_Team_Graduation_Project_Documentation.docx`:

* **ParkPulse Core & E2E Test Suite:** `25 / 27` tests passed (`92.6%`) across JUnit 5, Mockito, and Selenium WebDriver, with root-cause diagnostics and remediation plans documented.
* **Web Manual QA & Defect Audit (`AutomationExercise.com`):** Deduplicated and standardized **77 unique defect reports** (`16 High`, `33 Medium`, `28 Low`) across **9 functional modules** with full reproduction steps and release readiness assessment.
* **REST API Verification (Postman):** Executed **27 automated API test cases** (`16 Official` + `11 Negative`), achieving `100%` pass rate on official endpoints and isolating `4` input validation defects on account creation.
* **Relational Database & SQL Audit:** Executed **21 SQL integrity test cases** (`90.48%` pass rate), validating constraints, relational keys, aggregate functions, and duplicate data anomalies.

---

## 9. Project Structure

```text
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
├── docs/                        # Project logo, screenshots & QA documentation
├── target/
├── docker-compose.yml
└── pom.xml
```

---

## 10. Team Members & Acknowledgments

### Developed by **Team Mon** (DEPI / Software Testing Track):
* **Hagar Mahmoud**
* **Menna Habib**
* **Sarah Yusuf**
* **Yara Rabie**

We express our sincere appreciation to our mentor, **Dr. Mina Younan**, for his outstanding supervision, expert feedback, and continuous support throughout the Software Testing Track, and to the **Digital Egypt Pioneers Initiative (DEPI)** for providing this intensive development and QA training path.