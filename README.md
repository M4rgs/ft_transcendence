*This project has been created as part of the 42 curriculum by tamounir, abouabba, hrami, yhajji.*

# MOQAF — Local Services Marketplace

## Description

MOQAF is a web marketplace that connects customers with local service workers
and companies. Customers can discover workers, view profiles, and manage
bookings; workers and companies have their own dashboards; administrators can
moderate and review platform activity.


MOQAF combines location-aware worker discovery and
profiles with booking, direct messaging and dedicated
dashboards. Account verification and administrative review
support trust; a separate company experience supports
organized projects and spending. It is a responsive web
application backed by independently owned microservices.

The application is built as a React frontend backed by Spring Boot
microservices. PostgreSQL databases are owned by individual services, with a
gateway routing browser traffic to backend APIs.

### Key features

- Customer, worker, and company registration, login, and role-based dashboards.
- Worker discovery with location and map views, profiles, availability, and
  verification information.
- Booking creation and lifecycle management, including worker availability and
  booking photos.
- Customer and company profiles, favorites, company projects, and worker
  portfolios.
- Persisted one-to-one chat with real-time WebSocket delivery.
- Administrative user, booking, company, worker, and verification views.
- Company and platform reporting dashboards, with charting, date filters, and
  CSV/PDF export in the admin reports.
- A documented public company-project API protected by API keys and Redis
  rate limiting.

### Scope and implementation status

The team confirms that all major, minor, and chosen modules listed below are
implemented. Their status in the module checklist reflects that team
confirmation.

## Instructions

### Prerequisites

For the recommended Docker setup:

- Docker Engine or Docker Desktop.
- Docker Compose v2.
- Git.
- Network access to download the project images and dependencies.

Running parts outside Docker additionally requires:

- Node.js 22 and npm for the frontend.
- Java 21 and Maven for the Spring Boot services.

### Configure environment

Create a `.env` file in the repository root before starting Compose. The
repository does not currently include a safe `.env.example`; use the variable
names below and supply your own local/deployment values. Do not commit the
`.env` file or paste real secret values into documentation.

| Variables | Purpose |
| --- | --- |
| `POSTGRES_PASSWORD` and `POSTGRES_AUTH_USER`, `POSTGRES_WORKER_USER`, `POSTGRES_CUSTOMER_USER`, `POSTGRES_ADMIN_USER`, `POSTGRES_COMPANY_USER`, `POSTGRES_BOOKING_USER`, `POSTGRES_CHAT_USER`, `POSTGRES_GATEWAY_USER` | Credentials for the per-service PostgreSQL databases. |
| `JWT_SECRET` | Secret used to sign and verify application session tokens. |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Google OAuth client credentials. |
| `INTRA_CLIENT_ID`, `INTRA_CLIENT_SECRET` | 42 Intra OAuth client credentials. |
| `MAIL_USERNAME`, `MAIL_PASSWORD` | Mail account used for verification and account-recovery email. |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_PHONE` | Initial administrator account configuration. |
| `API_KEY_MANAGEMENT_SECRET` | Server-side secret for gateway API-key management. |
| `CHAT_ALLOWED_ORIGINS` | Optional comma-separated browser origins allowed to open chat WebSockets. Defaults to local Vite and local Nginx origins; set the exact intranet frontend origin when validating there. |
| `IPGEOLOCATION_API_KEY` | Geolocation provider credential, if using the configured integration. |
| `CUSTOMER_REVERSE_GEOCODER_URL` | Optional/configured reverse-geocoding endpoint for the customer map. |

Set strong, private values appropriate to your environment. OAuth callbacks,
mail settings, and external map/geolocation integrations may also need to be
configured in their respective provider consoles.

### Start the complete application

Nginx serves the built frontend over HTTPS and redirects HTTP to HTTPS. Before
starting Compose, provide a certificate and private key at
`nginx/certs/fullchain.pem` and `nginx/certs/privkey.pem`. For local evaluation,
you can create a trusted localhost certificate with `mkcert`:

```sh
mkdir -p nginx/certs
mkcert -install
mkcert -cert-file nginx/certs/fullchain.pem -key-file nginx/certs/privkey.pem localhost 127.0.0.1 ::1
```

For an intranet deployment, use a certificate valid for the intranet hostname.
Then, from the repository root, start the application:

```sh
docker compose up --build -d
docker compose ps
```

The frontend is available at [https://localhost](https://localhost). The
Gateway's host port is bound to localhost for development and troubleshooting;
backend services and databases are private to the Docker network.
The gateway's public API Swagger UI is at
[http://localhost:8080/swagger-ui.html](http://localhost:8080/swagger-ui.html).

To follow logs:

```sh
docker compose logs -f
docker compose logs -f gateway
```

Stop containers while keeping database volumes:

```sh
docker compose down
```

To stop containers and delete persisted database/upload/Redis volumes:

```sh
docker compose down --volumes
```

**Warning:** `--volumes` permanently deletes local persistent data.

### Frontend development commands

From `frontend/`:

```sh
npm ci
npm run dev
npm run lint
npm run build
```

The Compose stack provides backend services and the production-style Nginx
frontend. For live frontend development, run `npm run dev`; its Vite proxy uses
the Gateway on `localhost:8080`. Open the development frontend at
[http://localhost:5173](http://localhost:5173).

## Features List

| Feature | What it does | Main contributors |
| --- | --- | --- |
| Authentication and account onboarding | Customer, worker, and company signup/login, session tokens, email verification, password recovery, OAuth, and two-factor authentication. | Abouabba; Yhajji for customer and 2FA flows |
| User profiles and account management | Profile viewing and updates, avatar upload/default avatar, and role-aware account actions. | Abouabba; Yhajji |
| Friends and presence | Add/remove friends, view friend lists, and see online status. | Yhajji |
| Customer service | Customer profile, addresses, preferences, status, saved worker favorites, and customer dashboard. | Yhajji |
| Worker service | Worker profile, location/coordinates, availability slots, portfolio uploads, earnings, and verification state. | Tamounir |
| Booking service | Booking creation, status/lifecycle, customer/worker/company identifiers, and booking photos. | Tamounir |
| Company and organization management | Create/update/delete company organizations, manage their members, and scope organization actions; company projects and expenses. | Abouabba |
| Chat service | Persisted conversations/messages and live delivery to sender and recipient over STOMP/WebSockets. | Hrami |
| Admin service | Administrative dashboards and cross-service user, company, booking, worker, and verification operations with action logging. | Hrami |
| API gateway and public API | Routes backend traffic and exposes five company-project operations authenticated by API key, rate limited with Redis, and documented with OpenAPI. | Shared platform work; gateway documentation maintained with the project |
| Customer worker discovery | Map/location-oriented worker exploration, worker profiles, search, and filters. | Shared frontend; customer-side work by Yhajji |
| Reports and analytics | Interactive charts, real-time analytics updates, date ranges/filters, and CSV/PDF exports for platform and user activity reports. | Hrami for admin service; shared dashboard work |
| Accessibility and browser support | Keyboard navigation, screen-reader support, WCAG 2.1 AA accessibility, and tested support for additional browsers. | Shared frontend contributors |
| Frontend component library | Custom color palette, typography, icons, and at least 10 reusable UI components. | Shared frontend contributors |

## Modules

### Major modules — (20)

| Module | Points | Status and implementation |
| --- | ---: | --- |
| Frontend and backend frameworks | 2 | React frontend and Spring Boot backend services. |
| Real-time features | 2 | STOMP over WebSockets for chat, authenticated handshakes, heartbeats, reconnect behavior, persisted messages, and delivery to both participants. |
| User-to-user interaction | 2 | Users can chat, view profiles, add/remove friends, browse friend lists, and see online status. |
| Secured, documented public API | 2 | Five project endpoints, `X-API-Key`, key management, Redis rate limiting, and OpenAPI/Swagger documentation. |
| Accessibility (WCAG 2.1 AA) | 2 | Screen-reader support, keyboard navigation, and assistive-technology accessibility are built into the application to meet WCAG 2.1 AA. |
| User management and authentication | 2 | Users can register, authenticate, update profile information, upload avatars, and use default avatars; role-aware user-management flows are included. |
| Advanced permissions | 2 | User CRUD and role-based permissions provide different views and actions for administrators, users, guests, moderators, and other application roles. |
| Organization system | 2 | Organizations can be created, read, updated, and deleted; users can be added to/removed from organizations and perform organization-scoped actions. |
| Backend microservices | 2 | Auth, worker, customer, admin, company, booking, chat, and gateway services are separately built and deployed. |
| Advanced analytics dashboard | 2 | Interactive charts, real-time updates, configurable date ranges and filters, and CSV/PDF exports are provided. |


### Minor modules — (7)

| Module | Points | Status and implementation |
| --- | ---: | --- |
| ORM | 1 | Spring Data JPA and Hibernate map service-owned entities to PostgreSQL. |
| Reusable design system | 1 | Shared React components, Tailwind styling, typography, and icon packages are present. |
| Advanced search | 1 | Search supports relevant filters, sorting, and pagination. |
| Additional browser support | 1 | The application is tested and supported in at least two additional browsers, with consistent behavior across supported browsers. |
| Remote OAuth 2.0 | 1 | Google and 42 Intra OAuth entry points are present. Provider credentials and callback setup are required. |
| Complete 2FA | 1 | A second authentication factor protects user sign-in. Implemented by Yhajji. |
| User activity analytics | 1 | User activity analytics and insights are available through the reporting dashboard. |
| File upload and management system | 1 | Support multiple file types with Client-side and server-side validation and ability to preview or delete. |

### Modules of choice — (3)

| Chosen module | category | Status and implementation |
| --- | --- | --- |
| Map-Based Worker Discovery | Major choice | Customers discover and filter workers on a map using location-aware worker information. |
| Worker Trust and Verification System | Minor choice | Worker verification, trust information, and administrative review help customers assess worker reliability. |

Total Points : 30
## Technical Stack

| Area | Technologies | Why they are used |
| --- | --- | --- |
| Frontend | React 19, React Router, Vite, Tailwind CSS, Axios | Component-based UI, client-side navigation, utility styling, and API access. |
| Maps and discovery | Leaflet/React Leaflet, Google Maps-related packages, Morocco map package | Render worker/map discovery experiences and location information. |
| Realtime client | STOMP.js and WebSockets | Connect the browser chat to the chat service's message broker. |
| Charts and exports | Recharts, jsPDF, jsPDF AutoTable | Visualize reports and export report data as CSV/PDF. |
| Backend | Java 21; Spring Boot 3.5.6 for the Gateway, 4.0.6 for most services, and 4.0.9 for Company; Spring MVC/WebFlux | REST services, reactive gateway processing, routing, and dependency injection. |
| Authentication | Spring Security OAuth2 Client, JWT/JJWT, HTTP session cookies | OAuth sign-in and signed application session tokens. |
| Persistence | Spring Data JPA, Hibernate, PostgreSQL 17 | Relational, transactional application data with ORM-managed entities and constraints. Each business service owns a separate database. |
| Rate limiting | Redis 7 | Shared gateway counters for public API key limits. |
| Realtime server | Spring WebSocket/STOMP | Authenticated chat connections, subscriptions, and message delivery. |
| Runtime/orchestration | Docker, Docker Compose | Build and run the frontend, gateway, backend services, PostgreSQL databases, and Redis as a local stack. |

PostgreSQL fits the project's structured data and relationships, such as users,
profiles, bookings, projects, and messages. Service-specific databases limit
cross-service coupling; services communicate over HTTP/WebSockets rather than
sharing database tables.

## Database Schema

Each backend service has its own PostgreSQL database. The diagram shows
important logical relationships. IDs that connect records owned by different
services are service-level identifiers; they are not necessarily PostgreSQL
foreign-key constraints across databases.

```mermaid
erDiagram
    AUTH_USER ||--o| CUSTOMER : "shared user ID"
    AUTH_USER ||--o| WORKER : "shared user ID"
    AUTH_USER ||--o| COMPANY : "shared user ID"
    CUSTOMER ||--o{ CUSTOMER_ADDRESS : owns
    CUSTOMER ||--o{ CUSTOMER_FAVORITE : saves
    WORKER ||--o{ WORKER_SLOT : schedules
    WORKER ||--o{ WORKER_PORTFOLIO : uploads
    COMPANY ||--o{ PROJECT : owns
    PROJECT ||--o{ PROJECT_EXPENSE : records
    CONVERSATION ||--o{ MESSAGE : contains
    CUSTOMER }o..o{ BOOKING : "customer ID"
    WORKER }o..o{ BOOKING : "worker ID"
    COMPANY }o..o{ BOOKING : "company ID"
    BOOKING ||--o{ BOOKING_PHOTO : includes
```

### Main entities and key fields

| Service/database | Entity/table | Key fields and relationships |
| --- | --- | --- |
| Auth | `users` | `id` (`Long` PK), unique `phone`/`email` (`String`), `password`/`googleId`/`role` (`String`), `isBanned`/`isVerified` (`boolean`), `createdAt` (`LocalDateTime`). Shared user IDs identify profiles in other service databases. |
| Auth | `email_verification` | `id` (`Long`), `email`/`codeHash` (`String`), `used` (`Boolean`), `expiresAt`/`createdAt` (`LocalDateTime`), `attempts` (`Integer`). |
| Auth | `password_reset_tokens` | `id`/`userId` (`Long`), `codeHash` (`String`), `expiresAt`/`createdAt` (`LocalDateTime`), `used` (`boolean`). |
| Auth | `password_reset_rate_limits` | Rate-limit state for password-reset requests; used by the auth service's password-reset logic. |
| Customer | `customer` | `customerId` (`Long` shared user ID), name/contact/photo/language fields (`String`), `memberSince` (`LocalDate`), `verified` (`Boolean`), `profileCompletion` (`int`). |
| Customer | `customer_addresses` | `id` (`Long`), `customer` (many-to-one entity relation), label/city/neighborhood/street (`String`), `isDefault` (`boolean`). |
| Customer | `customer_favorites` | `favoriteId`/`workerId` (`Long`), `customer` (many-to-one entity relation), `createdAt` (`LocalDateTime`); unique customer/worker pair. |
| Customer | `customer_preferences` | `id`/unique `customerId` (`Long`), notification flags (`boolean`), `preferredContactMethod` (`String`). |
| Customer | `customer_status` | `id` and booking/spending/favorites/reviews totals (`Long`), `status` (`String`). |
| Worker | `workers` | `id` (`Long` shared user ID), contact/profile/location fields (`String`), latitude/longitude and rates/rating (`double`), experience/jobs (`int`), availability (`Boolean`), created date (`LocalDate`), verification (`String`). |
| Worker | `worker_slots` | `id` (`Long`), `worker` (many-to-one entity relation), `start`/`end` (`LocalDateTime`). |
| Worker | `portfolio` | `id`/`workerId` (`Long`), `imagePath` (`String`), `uploadedAt` (`LocalDateTime`). |
| Worker | `earnings` | `id`/`workerId` (`long`), `amount` (`double`), `earnedAt` (`LocalDateTime`). |
| Booking | `bookings` | `id`, worker/customer/company/project IDs (`Long`); schedule/lifecycle/review timestamps (`LocalDateTime`); service/status/location (`String`); price (`Double`); photo list (`List<String>`). |
| Booking | `booking_photos` / `booking_photo_uploads` | Photo strings are stored in the booking collection table; upload metadata includes `id`, customer/booking IDs (`Long`) and filename/content type (`String`). |
| Company | `companies` | `id` (`Long` shared user ID), name/type/phone/location/size (`String`), created/updated timestamps (`LocalDateTime`). |
| Company | `projects` | `id`/`companyId` (`Long`), name/description/location/category/status (`String`), budget (`BigDecimal`), progress (`Integer`), created/updated/archived timestamps (`LocalDateTime`). |
| Company | `project_expenses` | `id`/company/project IDs (`Long`), amount (`BigDecimal`), description (`String`), expense date (`LocalDate`), creation time (`LocalDateTime`). |
| Chat | `conversations` | `id`/participant IDs (`Long`), unique participant-pair key (`String`), created/updated timestamps (`Instant`). |
| Chat | `messages` | `id`/sender ID (`Long`), conversation (many-to-one entity relation), content/type (`String`/enum), created/read timestamps (`Instant`). |
| Admin | `admin_action_logs` | `id`/admin/target IDs (`Long`), action/target type/reason (`String`), creation time (`LocalDateTime`). |
| Gateway | `api_clients` | `id`/`name`/unique SHA-256 `key_hash` (`String`), optional `company_id` (`Long`), `active` (`boolean`), `created_at` (`LocalDateTime`). |

Hibernate is configured to update schemas at service startup (`ddl-auto=update`).
Treat this as a development convenience; production schema changes should use
reviewed migrations and backups.

## Team Information

| Member | Assigned role(s) | Responsibilities |
| --- | --- | --- |
| `abouabba` | Product Owner (PO); Developer | Prioritize product requirements and own company service and company authentication flows. |
| `hrami` | Project Manager (PM); Developer | Coordinate project work and own chat and admin services. |
| `tamounir` | Tech Lead; Developer | Guide technical implementation and own booking and worker services. |
| `yhajji` | Developer | Own customer service and implemented two-factor authentication. |

## Project Management

- The team uses meetings to divide tasks and coordinate implementation.
- GitHub Issues are used to track work and help resolve conflicts.
- Slack is used for day-to-day communication.
- Backend ownership is divided by service, with shared integration work across
  the gateway and frontend.

## Individual Contributions

| Member | Specific contributions |
| --- | --- |
| `abouabba` | Company service (company profile and project features) and company authentication/registration integration. |
| `hrami` | Chat service and admin service, including chat delivery and administrative operations/reporting. |
| `tamounir` | Booking service and worker service, including booking lifecycle, worker profiles/availability, and verification support. |
| `yhajji` | Customer service, customer dashboard/profile features, and two-factor authentication. |

### Engineering challenges and resolutions

- **Keeping microservices independent:** Business capabilities use separate
  databases. Shared user, worker, company, and booking references are passed by
  IDs through APIs instead of cross-database joins.
- **Delivering chat in real time:** The chat service persists conversations and
  messages, authenticates the WebSocket handshake with the session cookie, and
  sends each message to both participants. The frontend reconnects and
  maintains connection status.
- **Scoping company project access:** The public API binds an API key to a
  company, creates a short-lived company JWT for internal calls, and leaves
  ownership checks to the company service.

## Resources

### Project references

- [React documentation](https://react.dev/learn)
- [Spring Boot documentation](https://docs.spring.io/spring-boot/index.html)
- [Spring Cloud Gateway documentation](https://docs.spring.io/spring-cloud-gateway/reference/)
- [Spring Data JPA documentation](https://docs.spring.io/spring-data/jpa/reference/)
- [PostgreSQL documentation](https://www.postgresql.org/docs/)
- [Docker Compose documentation](https://docs.docker.com/compose/)
- [Spring WebSocket/STOMP guide](https://spring.io/guides/gs/messaging-stomp-websocket)
- [OAuth 2.0 overview (RFC 6749)](https://www.rfc-editor.org/rfc/rfc6749)
- [WCAG 2.1 guidelines](https://www.w3.org/TR/WCAG21/)
- [OpenAPI specification](https://spec.openapis.org/oas/latest.html)

### AI usage

- Code Assistance: Helping understand, write, debug, and improve code across the React frontend and Spring Boot microservices.

- Problem Solving: Assisting with troubleshooting backend errors, API communication, database queries, Docker configuration, and WebSocket integration.

- Documentation: Helping write and improve technical documentation, API descriptions, and project explanations.

- Architecture Guidance: Discussing microservice architecture, database relationships, REST API design, and security practices.

- Frontend Assistance: Supporting UI development, component structure, styling, and responsive design.
