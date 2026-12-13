# SuDu AI Production Order Dashboard

A full-stack production-order dashboard built with Vue 3, Pinia, Node.js/Express, and SQLite.

## Features

- View production orders by due date
- Create orders with product name, positive quantity, and due date
- Move orders through Pending → In Progress → Completed
- Responsive, keyboard-accessible interface
- REST API with validation and appropriate HTTP errors

## Setup

### Requirements

- Node.js 20 or newer
- npm

### Install and run locally

```bash
npm install
npm install --prefix frontend
npm install --prefix backend
npm run dev
```

This starts both services:

- Frontend: http://localhost:5173
- Backend API: http://localhost:3001

Demo login: `admin` / `demo1234`

Optional environment variables:

```bash
JWT_SECRET=replace-this-in-production
DEMO_USERNAME=admin
DEMO_PASSWORD=demo1234
DATABASE_PATH=orders.db
```

`DATABASE_PATH` is passed to the backend and defaults to `orders.db` in the project directory.

### Run checks

```bash
npm test
npm run build
```

## API

- `POST /api/auth/login` — validate demo credentials and return a JWT
- `GET /api/orders` — retrieve production orders and priority scores
- `POST /api/orders` — create a production order
- `PATCH /api/orders/:id` — update an order status

All `/api/orders` endpoints require:

```text
Authorization: Bearer <JWT>
```

## Scalability and Distributed Architecture

The current SQLite implementation is intentionally simple for a pre-task and a local workload. It handles thousands of orders through indexed lookups and a single production-order table, but a production design should evolve in stages:

1. **Scale the database first:** move SQLite to PostgreSQL, add indexes for `due_date`, `status`, and `updated_at`, and use paginated, server-side filtering and sorting.
2. **Scale reads separately:** use read replicas and Redis caching for dashboards or status counts, with cache invalidation after create or status-update operations.
3. **Scale the API:** run stateless Express instances behind a load balancer. JWT verification requires no server-side session storage, so instances can be replaced independently.
4. **Protect the database:** use optimistic locking for status updates, and database migrations.
5. **Extend delivery:** deploy frontend and API independently, enable observability, logging in different code for checking purpose and add rate limits and health checks.

The Order Service would own the order schema and expose versioned REST endpoints or an internal RPC contract. It would publish events such as `order.created` and `order.status_changed` rather than directly calling downstream services. Authentication and authorization would be shared through a gateway and signed tokens. PostgreSQL, Redis, and the message broker would be independently deployed and monitored. This extension preserves the simple modular monolith today without introducing unnecessary microservices for the current scale.

## Assumptions

- New orders begin in the Pending status.
- Status changes may move between Pending, In Progress, and Completed. No other status will be use
- Quantity is a positive integer and due dates use ISO `YYYY-MM-DD` format.
- SQLite is sufficient for local development and demonstration; it is not assumed to handle high concurrent production traffic.
- Authentication uses a demo account for this pre-task, while production credentials and secrets would come from secure configuration.
- The priority score is a mock rule and will need historical outcome data and stakeholder-approved weighting before becoming an AI model.

## Testing Strategy

Jest with Supertest provides fast, isolated API tests using an in-memory SQLite database. Tests verify:

- unauthenticated order requests are rejected;
- valid orders are created with a `Pending` status and priority score;
- quantity and impossible due dates are rejected;
- existing order statuses can be updated or reopened; and
- missing or invalid input returns appropriate HTTP responses.

The test strategy is deliberately layered:

- **Unit tests:** validation functions and the mock priority calculation.
- **Integration/API tests:** Express routes, JWT middleware, SQL operations, and HTTP status/error contracts.
- **Frontend tests:** the next extension is to render login, order creation, status updates, and loading/error states with Vue Test Utils.
- **End-to-end tests:** Playwright should verify a user logs in, creates an order, changes status, and refreshes or reloads the dashboard.

Tests use separate in-memory databases so that cases do not share state. CI should run `npm test` and `npm run build` before deployment.

## Stakeholder Value

The Production Order Dashboard gives managers one clear, standardized place to create work, see what is due, update progress, and prioritize urgent jobs. It reduces manual tracking and repetitive status reporting while creating reliable data that can trigger notifications and future automated planning. This feature supports SuDu AI's goal of automating 80% of routine operations by replacing spreadsheet-style coordination with a structured workflow and a foundation for higher-level AI features such as scheduling recommendations, exception detection, and capacity planning. The intended benefit is faster decisions, fewer manual handoffs, and more consistent manufacturing operations for technical and non-technical users alike.

## Technical Choices

### Pinia instead of Vuex

Pinia was chosen because it is the official Vue state library for Vue 3, has TypeScript-first APIs, removes Vuex mutations, and provides a simpler and lighter store. Vuex is also valid, but Pinia better matches the project's Vue 3 Composition API architecture.

### Jest instead of Mocha

Jest was chosen because it provides test discovery, assertions, mocking, coverage support, and asynchronous test support in one setup. Supertest provides HTTP integration testing on top of Jest. Mocha is equally capable but would require additional libraries and configuration for the same batteries-included experience.

## Authentication

Demo credentials are `admin` / `demo1234`. The `/api/auth/login` endpoint returns a signed JWT; order endpoints require `Authorization: Bearer <token>`. Set `JWT_SECRET`, `DEMO_USERNAME`, and `DEMO_PASSWORD` in production instead of using development defaults.

## Priority Score

Each order includes a mock `priorityScore` from 0–100. The backend combines quantity and due-date urgency: closer due dates increase urgency, overdue dates receive the highest urgency, and larger quantities increase the quantity factor.

## AI Usage Log

AI tool: GitHub Copilot using MAI Code 2 Flash.

### 1. Continue an in-progress implementation

```text
Check on the requirement and see what else if i missed out
```

**Expanded prompt for context (reconstructed, not a verbatim transcript):**

```text
Please review the requirements for SuDu AI's Production Order Dashboard and compare them with the project already in the workspace. Continue from the existing work instead of starting over. Help complete the Vue 3 dashboard, Express API, SQLite persistence, order creation and status updates, validation, tests, and README. Keep the implementation modular, accessible, and straightforward, and explain any assumptions or technical choices.
```

**Relevant AI output:** The AI reviewed the supplied assignment and built on the project with a Vue 3 and TypeScript frontend using Pinia, an Express API, SQLite persistence, order list/create/status workflows, input validation, backend tests, and setup and architecture documentation.

**How incorporated:** I used the output to continue the partially completed assignment, then reviewed the API, SQL, validation, UI behavior, and documentation against the requirements. The expanded prompt above describes the context for clarity; it is not presented as the exact historical prompt.

### 2. Documentation requirements

**Prompt excerpt (sub-requirement 4.2 removed):**

```text
1. **Documentation**:
1. Provide a README with setup instructions, technical choices, architecture, scalability, and assumptions.
```

**Relevant AI output:** The AI expanded the README with setup commands, architecture, environment variables, assumptions, technical choices, scalability, and stakeholder value.

**How incorporated:** I reviewed and retained the documentation as a project summary and further expanded testing and distributed-system guidance.

### 3. Code optimization

**Exact prompt:**

```text
go through whole code, make sure all the code are optimized, DRY, Keep it simple (KISS) and not over engineered
```

**Relevant AI output:** The AI refactored API and frontend logic, centralized HTTP handling, moved API operations into a Pinia store, removed duplicate SQL/formatting patterns, added indexes and stricter validation, and ran tests/build checks.

**How incorporated:** I reviewed the refactor to keep useful separation while avoiding unnecessary abstractions.

### 4. Accessibility

**Exact prompt:**

```text
- Ensure the UI is responsive and follows basic accessibility best practices (e.g., keyboard navigation, ARIA labels).
```

**Relevant AI output:** The AI added a skip link, live regions, table caption and column scopes, a keyboard-scrollable table region, visible focus styles, labeled controls, and mobile header adjustments.

**How incorporated:** These improvements remain in the UI and should be checked with keyboard-only and screen-reader testing.

### 5. Git push and pull request skills

**Exact prompt:**

```text
help me to create an skill to git push, if there is changes, create a changelog with the current date. everytime the changelog need to be updated before able to push.

Then create a skill for pr
```

**Relevant AI output:** The AI created workspace skills for changelog-gated Git pushes and pull request preparation, plus a `pre-push` hook and setup script. The hook checks for today's dated `CHANGELOG.md` heading and requires the outgoing commits to include a changelog change.

**How incorporated:** The skills and guard were added under `.github/skills/`, `.githooks/`, and `scripts/`. This workspace is not currently initialized as a Git repository, so the hook is not active yet. After initializing or cloning the repository, run `./scripts/setup-git-hooks.sh` to enable it.
