# 💊 PHARMIX — AI-Powered Pharmacy Management System

**An intelligent pharmacy management platform combining pharmacy operations, inventory control, machine learning-driven demand forecasting, and AI-powered business intelligence.**

PHARMIX is a full-stack pharmacy management system designed to help pharmacies manage their daily operations while making smarter inventory and business decisions using data-driven intelligence.

It brings together product management, inventory tracking, batch and expiry management, point-of-sale billing, purchasing, sales analytics, demand forecasting, and an AI Pharmacy Copilot in one integrated platform.

---

## 📌 Project Overview

| Detail | Description |
|---|---|
| Project | PHARMIX |
| Type | Full-Stack Web Application |
| Domain | Pharmacy Management / Healthcare Technology |
| Architecture | Next.js application with AI/ML intelligence services |
| Database | Neon PostgreSQL |
| ORM | Prisma |
| AI Integration | Google Gemini |
| Status | Final-Year Project — Completed |

### 🎯 Problem Statement

Pharmacies need to manage several interconnected operations, including stock availability, medicine batches, expiry dates, sales, purchases, and customer transactions.

Traditional manual processes make it difficult to maintain accurate inventory records, identify stockout risks, monitor expiry dates, and make informed purchasing decisions.

PHARMIX addresses these challenges through a centralized digital platform that connects pharmacy operations with predictive intelligence and AI-assisted insights.

### 💡 Our Approach

PHARMIX combines two important capabilities:

1. **Operational Management:** Manage everyday pharmacy activities through integrated modules for products, inventory, billing, batches, purchases, sales, and customers.
2. **Intelligent Decision Support:** Analyze historical sales and inventory information to generate demand predictions, stock recommendations, risk alerts, and AI-assisted explanations.

---

## ✨ Key Features

### 1. Authentication & Role-Based Access Control

A role-based access system separates responsibilities and restricts access to authorized operations.

Four user roles are supported:

| Role | Responsibilities |
|---|---|
| ADMIN | Overall system access, user management, monitoring, and administration |
| PHARMACIST | POS operations, customer-related activities, and pharmacy workflows |
| INVENTORY_MANAGER | Product, inventory, batch, and purchasing operations |
| BUSINESS_ANALYST | Analytics, reporting, predictions, and business intelligence |

Additional capabilities:
- Secure authentication.
- Protected application routes and APIs.
- Role-based authorization.
- User creation and management.
- User activation and deactivation.
- Token versioning for session invalidation.

### 2. Product Management

Centralized management of pharmacy products.

- Create, update, and manage products.
- Product search and pagination.
- Category-based filtering.
- SKU and barcode identification.
- Purchase price, selling price, and MRP management.
- GST configuration.
- Product and inventory information.

### 3. Inventory Management

Monitor and manage stock across the pharmacy.

- Inventory creation and management.
- Current stock monitoring.
- Minimum and maximum stock levels.
- Reorder point configuration.
- Low-stock and stockout-risk identification.
- Inventory summaries.
- Stock adjustments.
- Stock transaction history.
- Inventory synchronization with batch and sales operations.

### 4. Batch & Expiry Management

Track individual medicine batches instead of treating all stock as a single quantity.

- Unique batch number management.
- Manufacturing and expiry date tracking.
- Batch quantity management.
- Batch-level purchase and selling prices.
- Expiry monitoring and alerts.
- Expired batch identification.
- FEFO (First Expiry, First Out) selection during applicable POS sales.
- Inventory synchronization when batches are created, updated, or adjusted.

**Why FEFO matters:** Medicines with earlier expiry dates should generally be sold before medicines with later expiry dates. PHARMIX uses batch-level selection to support this workflow.

### 5. Point of Sale (POS)

An integrated billing interface for pharmacy transactions.

- Search and add products.
- Barcode and QR-code scanning support through the scanner integration.
- Product lookup.
- Cart and quantity management.
- Batch selection using FEFO.
- GST calculation using product-specific GST rates.
- Cash, card, and UPI payment methods.
- Automatic invoice number generation.
- Sale processing and invoice retrieval.
- Printable invoice interface.
- Inventory updates after successful sales.

### 6. Sales & Returns Management

Manage pharmacy sales and their associated records.

- Sales history.
- Invoice-based sales search.
- Sales details and item records.
- Customer-linked transactions.
- Sales returns.
- Return-related stock adjustments.
- Transaction tracking.

### 7. Purchase & Purchase Returns

Manage stock replenishment and purchasing workflows.

- Purchase management.
- Supplier-related records.
- Purchase item tracking.
- Purchase history.
- Purchase returns.
- Inventory updates associated with purchasing operations.

### 8. Customer Management

Maintain customer information and connect customers with pharmacy transactions.

- Customer records.
- Customer information management.
- Customer-linked sales.
- Purchase history and transaction visibility.

### 9. Business Analytics & Dashboard

Convert operational data into meaningful business information.

- Revenue and sales summaries.
- Product and inventory insights.
- Stock status monitoring.
- Sales analytics.
- Visual dashboards and charts.
- Business performance information.

### 10. ML-Driven Demand Intelligence

One of the central differentiating features of PHARMIX is its demand and inventory intelligence layer.

The prediction engine uses historical sales and inventory information to calculate demand-related metrics and recommendations.

Capabilities include:

- Demand forecasting.
- Historical sales analysis.
- Seven-day and thirty-day demand metrics.
- Average daily demand.
- Demand trend identification.
- Predicted demand.
- Stock coverage estimation.
- Reorder recommendations.
- Recommended restock quantities.
- Inventory risk identification.
- Demand anomaly intelligence.
- Seasonal demand intelligence.
- Weather-related intelligence.
- Inventory decision support.

The prediction layer keeps analytical calculations separate from conversational AI.

This separation allows the system to use structured prediction results as evidence rather than relying on a language model to invent inventory calculations.

### 11. Inventory Decisions & What-If Simulation

PHARMIX includes decision-support capabilities to help inventory managers evaluate operational situations.

- Inventory recommendations.
- Inventory decision summaries.
- Inventory alerts.
- Stockout-risk analysis.
- Reorder recommendations.
- What-if inventory simulation.
- ABC-VED-related inventory intelligence.

These capabilities help turn inventory information into actionable operational insights.

### 12. AI Pharmacy Copilot

PHARMIX integrates Google Gemini to provide a conversational interface for pharmacy-related operational intelligence.

The Copilot connects user questions with relevant PHARMIX data before generating responses.

Supported operational intents include:

- Inventory overview.
- Stockout risk.
- Reorder recommendations.
- Demand trends.
- Expiry risk.
- Seasonal demand.
- Notification summaries.

**Copilot processing flow:**

```text
User Question
      |
      v
Intent Detection
      |
      v
Context Selection
      |
      v
PHARMIX Operational Data
      |
      v
Gemini AI Processing
      |
      v
Response Validation
      |
      v
Contextual AI Response
```

The Copilot is designed as an operational decision-support assistant. It is not intended to independently diagnose patients, prescribe medicines, or replace professional pharmacist judgment.

### 13. Notification & Risk Center

A centralized notification system aggregates important operational events.

Notification categories include:

- Low stock.
- Stockout risk.
- Expiry risk.
- Demand spikes and drops.
- Weather signals.
- Forecast updates.
- Purchase alerts.
- Supplier alerts.
- Audit alerts.
- AI insights.
- System notifications.

Additional capabilities:
- Severity-based notifications.
- Read and unread status.
- Unread notification counts.
- Mark individual notifications as read.
- Mark all notifications as read.
- Notification integration with inventory and intelligence services.

### 14. Audit Logs

Track important application activities for operational visibility and accountability.

- Activity records.
- User-related activity tracking.
- Audit log viewing.
- Role-restricted audit access.

---

## 🏗️ System Architecture

PHARMIX follows a modular full-stack architecture.

```text
                    PHARMIX
                       |
          +------------+------------+
          |                         |
          v                         v
     Frontend UI               Backend APIs
      Next.js                  Next.js Route
      React                    Handlers
      TypeScript                    |
          |                         |
          +------------+------------+
                       |
                       v
                Business Services
                       |
       +---------------+----------------+
       |               |                |
       v               v                v
  Pharmacy         Prediction       Notification
  Services         Services         Services
       |               |                |
       +---------------+----------------+
                       |
                       v
                Neon PostgreSQL
                       |
             +---------+----------+
             |                    |
             v                    v
        Prisma ORM          Historical Data
                                  |
                                  v
                           Demand Intelligence
                                  |
                                  v
                             Gemini AI
                                  |
                                  v
                          Pharmacy Copilot
```

### Architectural Separation

The system separates important responsibilities:

- **Frontend:** User interface and interactive workflows.
- **API layer:** Authentication, validation, authorization, and request handling.
- **Business services:** Pharmacy operations and business rules.
- **Database layer:** Persistent relational data using PostgreSQL and Prisma.
- **Prediction layer:** Demand calculations and inventory intelligence.
- **AI layer:** Natural-language understanding and explanations using Gemini.
- **Notification layer:** Operational alerts and notification management.

---

## 🧠 AI Architecture: Prediction Engine vs. Gemini

An important design decision in PHARMIX is keeping prediction logic separate from conversational AI.

| Prediction / ML Layer | Gemini AI Layer |
|---|---|
| Processes historical sales and inventory data | Understands natural-language questions |
| Calculates demand metrics | Helps explain operational information |
| Estimates stock coverage | Organizes contextual responses |
| Generates reorder recommendations | Assists users in exploring insights |
| Provides structured prediction results | Uses relevant PHARMIX context |

**The prediction engine is the analytical layer. Gemini is the conversational and explanation layer.**

This architecture helps maintain a separation between data-driven calculations and generated language.

---

## 🛠️ Technology Stack

### Frontend

- Next.js 16
- React 19
- TypeScript
- Tailwind CSS
- Framer Motion
- Recharts
- Lucide React

### Backend

- Next.js App Router
- Next.js Route Handlers
- TypeScript
- Node.js
- Zod validation

### Database & ORM

- PostgreSQL
- Neon Database
- Prisma ORM

### AI & Machine Learning

- Google Gemini API
- Google GenAI SDK
- Python / FastAPI-based ML service integration
- Demand forecasting and inventory intelligence services

### Security & Infrastructure

- JWT-based authentication
- Role-Based Access Control (RBAC)
- Password hashing
- Upstash Redis rate limiting
- Audit logging
- Environment-based configuration

### Development Tools

- Visual Studio Code
- Git
- GitHub
- Postman
- npm

---

## 🔐 Security & Reliability

Security and data consistency are important parts of PHARMIX.

Implemented mechanisms include:

- Protected routes and API authorization.
- Role-based access checks.
- Password hashing.
- Request validation using Zod.
- Rate limiting for sensitive endpoints.
- Audit logging.
- Environment-based secret management.
- Database constraints and relational integrity through Prisma.
- Sale idempotency to help prevent duplicate transaction processing.
- Stock validation during sales.
- Batch-level inventory synchronization.

### Rate Limiting

The application uses Upstash Redis-based rate limiting for important endpoints.

| Operation | Configured Limit |
|---|---|
| Login | 5 requests per minute per IP |
| General API | 100 requests per minute per user |
| Copilot | 10 requests per minute per user |

### Transaction Consistency

PHARMIX also addresses practical backend engineering concerns:

- Sale idempotency keys.
- Stock availability validation.
- Batch quantity validation.
- Inventory maximum-stock constraints.
- Stock transaction records.
- Synchronization between batch quantities and inventory totals.

---

## 🗄️ Database

PHARMIX uses a relational PostgreSQL database hosted on Neon.

Prisma ORM manages database access, relationships, migrations, and generated client code.

Major data areas include:

- Users and roles.
- Products and categories.
- Inventory.
- Batches.
- Stock transactions.
- Suppliers.
- Purchases and purchase items.
- Purchase returns.
- Customers.
- Sales and sale items.
- Sales returns.
- Notifications.
- Audit logs.

The database is designed to maintain relationships between pharmacy operations and support consistent inventory and transaction records.

---

## 🚀 Getting Started

Follow these steps to run PHARMIX locally.

### Prerequisites

Install the following:

- Node.js 24 or compatible version.
- npm.
- Git.
- A Neon PostgreSQL database.
- A Google Gemini API key.

### 1. Clone the Repository

```bash
git clone https://github.com/SyedMohammed2005/PHARMIX.git
```

### 2. Navigate to the Project

```bash
cd PHARMIX
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env` file in the project root.

Add the required configuration:

```env
DATABASE_URL="your_neon_postgresql_connection_string"

GEMINI_API_KEY="your_google_gemini_api_key"
```

Additional service configuration may be required depending on the enabled integrations. Refer to the project's environment configuration and `.env.example`, if present.

**Important:** Never commit `.env` files, database credentials, API keys, or other secrets to GitHub.

### 5. Generate the Prisma Client

```bash
npx prisma generate
```

### 6. Apply Existing Database Migrations

For a database initialized from the project's existing migrations:

```bash
npx prisma migrate deploy
```

Ensure the database connection is configured correctly before applying migrations.

### 7. Start the Development Server

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

---

## 🧪 Testing & Validation

The project uses TypeScript validation and API-level testing during development.

TypeScript validation:

```bash
npx tsc --noEmit
```

The application was developed with API testing and browser-based verification of important workflows.

Recommended end-to-end demo flow:

1. Sign in using an authorized account.
2. Explore the dashboard.
3. Create or inspect pharmacy products.
4. Review inventory and batch information.
5. Perform a POS transaction.
6. Verify invoice and stock updates.
7. Review sales and purchase records.
8. Explore analytics and demand predictions.
9. Review inventory alerts and recommendations.
10. Ask PHARMIX Copilot an operational question.
11. Review notification and audit information.

---

## 📂 Project Organization

PHARMIX is organized around Next.js App Router, reusable UI components, and modular business services.

Important areas include:

```text
PHARMIX/
│
├── app/
│   ├── (auth)/
│   ├── (dashboard)/
│   └── api/
│
├── components/
│   ├── copilot/
│   ├── layout/
│   ├── pos/
│   └── scanner/
│
├── lib/
│   ├── gemini.ts
│   ├── prisma.ts
│   └── ...
│
├── services/
│   ├── copilot/
│   ├── prediction.service.ts
│   ├── notification.service.ts
│   └── ...
│
├── prisma/
│
├── src/
│   └── generated/
│       └── prisma/
│
├── prisma.config.ts
├── package.json
└── README.md
```

*This is a high-level view of the main project areas, not an exhaustive listing of every file.*

---

## 🌟 What Makes PHARMIX Different?

PHARMIX is more than a basic pharmacy CRUD application.

Its key engineering and product highlights include:

1. **Integrated Pharmacy Workflow:** Products, batches, inventory, purchasing, billing, sales, and returns work together.
2. **Batch-Level Stock Management:** Inventory quantities are synchronized with individual batches.
3. **FEFO-Based Billing:** Batch selection considers expiry dates.
4. **Transaction Reliability:** Idempotency and stock validation help protect sales operations.
5. **Demand Intelligence:** Historical sales and inventory metrics support forecasting and restocking decisions.
6. **AI-Powered Copilot:** Users can explore operational information through natural-language questions.
7. **Operational Risk Monitoring:** Notifications combine stock, expiry, demand, and AI-related signals.
8. **Role-Based Security:** Different pharmacy roles receive access to the operations relevant to their responsibilities.

---

## 🔮 Future Scope

Potential areas for future enhancement include:

- Advanced medicine information and reference management.
- Configured medicine alternatives with pharmacist approval.
- More sophisticated forecasting and model evaluation.
- Additional external integrations.
- Advanced reporting and export capabilities.
- Expanded automated testing and monitoring.

---

## 👨‍💻 Project Information

**PHARMIX — AI-Powered Pharmacy Management System**

Developed as a final-year Computer Science and Engineering project.

**GitHub Repository:**  
https://github.com/SyedMohammed2005/PHARMIX

**Primary Focus Areas:**
- Full-Stack Web Development
- Backend Engineering
- Database Design
- Pharmacy Operations
- Machine Learning Integration
- Generative AI Integration
- Secure API Development

---

## 📜 Disclaimer

PHARMIX is an academic and software engineering project designed for pharmacy operations and inventory decision support.

Its AI-generated information and predictions are intended to assist operational decision-making. They do not replace qualified pharmacists, medical professionals, or official medical guidance.

---

**Built with a focus on full-stack engineering, intelligent inventory management, and practical AI integration.**
