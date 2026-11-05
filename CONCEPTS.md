# MOQAF / ft_transcendence — Concept Knowledge Base

All concepts encountered while building the microservices marketplace. Organized by category. Use as a revision checklist.

---

## 1. Spring Boot Core

| Concept | What it is | Why it matters here |
|---|---|---|
| `@RestController` | Marks a class as an HTTP endpoint provider, returns JSON | Every controller needs it (`@Controller` returns HTML instead) |
| `@Service` | Marks a class as business logic | `AdminUserService`, `AuthServiceClient` |
| `@Repository` | Marks a class as database access | `UserRepository`, `AdminActionLogRepository` |
| `@Configuration` + `@Bean` | Declares Spring-managed objects | `RestClientConfig` creates the RestClient bean |
| Dependency Injection | Spring passes dependencies into constructors instead of you creating them | Every class takes its deps in the constructor |
| Constructor Injection | Pass deps via constructor (not field `@Autowired`) | Best practice — objects are never half-built |
| Layered Architecture | Controller → Service → Repository | Controller does HTTP, Service does logic, Repository does DB |

---

## 2. REST Endpoints

| Concept | What it is |
|---|---|
| `@GetMapping("/path")` | Handles GET requests on that path |
| `@PostMapping("/path")` | Handles POST (create) |
| `@PatchMapping("/path")` | Handles PATCH (partial update) |
| `@PathVariable Long id` | Extracts `{id}` from the URL path into a parameter |
| `@RequestBody DTO obj` | Deserializes the JSON request body into a Java object |
| `ResponseEntity<T>` | Wraps a response with status code + body |
| `ResponseEntity.ok(x)` | Wraps `x` in a 200 OK response |
| `ResponseEntity<?>` | Wildcard — method may return different body types |
| `@RequestMapping("/api")` | Class-level base path for all endpoints |

---

## 3. DTOs vs Entities

| Concept | What it is | Why it matters |
|---|---|---|
| Entity | A database table row (`@Entity`, `@Table`) | Never send directly over HTTP |
| DTO | Plain data shape, no JPA annotations | Safe to send over HTTP |
| Why DTOs | Entities leak `password`, `passwordHash`, internal fields | `VerificationView` = safe version of `User` |
| Duplicate DTOs | Each service has its own copy of the same shape | Services can't share classes, only JSON |
| Mapping | `VerificationView.from(user)` converts entity → DTO | `.stream().map(VerificationView::from)` |

---

## 4. JPA / Database

| Concept | What it is |
|---|---|
| `@Entity` | Marks a class as a database table |
| `@Id` + `@GeneratedValue(strategy = IDENTITY)` | Auto-increment primary key |
| `@Column(unique = true)` | Adds a UNIQUE constraint |
| `JpaRepository<T, Long>` | Base interface giving `save()`, `findById()`, `findAll()`, `deleteById()` |
| Derived queries | Method name auto-generates SQL: `findByRoleAndIsVerifiedFalse` → `WHERE role=? AND is_verified=false` |
| `findTop10ByOrderByCreatedAtDesc()` | Derived query with limit + sort |
| `save(entity)` | INSERT if new, UPDATE if exists |
| `Optional<T>` | Return type of `findById()` — `.orElse(null)` handles missing |
| `@CreationTimestamp` | Auto-sets `createdAt` on insert |
| `ddl-auto=update` | Hibernate auto-creates/alters tables at startup |
| `ddl-auto` gotcha | Adding a NOT NULL column to a populated table fails without a DEFAULT |

---

## 5. Auth & Security

| Concept | What it is |
|---|---|
| BCrypt | Password hashing algorithm — one-way, salted, slow by design |
| BCrypt strength 12 | Cost factor = 2^12 iterations. Higher = slower + safer |
| Password hash | Never store plain passwords, only `$2a$12$...` hashes |
| Salt | Random string baked into the hash so identical passwords hash differently |
| JWT | JSON Web Token — a signed, stateless, self-contained token |
| JWT structure | `header.payload.signature` (base64url encoded) |
| JWT signing vs encrypting | Signed = tamper-proof but readable. Never put secrets in a JWT |
| JWT claims | `sub` (userId), `iat` (issued at), `exp` (expiry), plus custom (`role`, `email`) |
| `exp` (expiry) | Token becomes invalid after this timestamp. No server-side session needed |
| Stateless auth | Server stores nothing. Token carries everything |
| Role-based access control | `AdminGuard` checks `role == "admin"` before allowing action |
| `isBanned` flag | Blocks login/actions without deleting the user |
| `isVerified` flag | Worker must be approved before receiving bookings |

---

## 6. Cookies

| Concept | What it is |
|---|---|
| `httpOnly` | JavaScript can't read the cookie. Blocks XSS token theft |
| `secure` | Only sent over HTTPS. Never send auth cookies over plain HTTP |
| `sameSite=Strict` | Cookie only sent for same-site requests. Blocks CSRF |
| `sameSite=None` | Sent cross-site — requires `secure=true` |
| `path=/` | Cookie sent for all paths on the domain |
| `maxAge` | Cookie lifetime in seconds |
| `credentials: 'include'` | Fetch option that makes the browser send cookies cross-origin |

---

## 7. Microservices

| Concept | What it is |
|---|---|
| Service boundary | Each service owns one business capability |
| Database-per-service | Each service has its own DB. No shared tables |
| Inner HTTP (service-to-service) | One service calling another over HTTP, not importing its classes |
| `RestClient` | Spring's synchronous HTTP client for calling other services |
| API Gateway | Single entry point that routes requests to the right service |
| Gateway routing | `Path=/api/admin/**` → `uri: http://admin-service:8890` |
| Service discovery | Using service name as hostname inside Docker network |
| Single responsibility | One reason to change per class |
| Aggregation | Combining data from multiple services into one response |

---

## 8. RestClient Details

| Concept | What it is |
|---|---|
| `RestClient.create(url)` | Creates an HTTP client for a base URL |
| `.get() .uri(path)` | Builds a GET request |
| `.patch() .uri(path, param)` | Builds a PATCH with a URL parameter |
| `.body(obj)` (send) | Attaches a request body, serialized to JSON |
| `.retrieve()` | Actually sends the request and checks the status |
| `.body(Type.class)` (receive) | Deserializes the response into a type |
| `.body(String.class)` | Receive as String (non-generic, use `.class`) |
| `ParameterizedTypeReference` | Workaround for Java type erasure when receiving `List<T>` |
| Java type erasure | Generics don't exist at runtime, so `List<X>.class` is illegal |
| URI templates | `"/api/users/{id}"` with `uri(path, 42)` → `/api/users/42` |

---

## 9. Java Language

| Concept | What it is |
|---|---|
| Stream API | `.stream().map().filter().toList()` — functional pipeline over collections |
| `map()` | Transforms each element |
| `filter()` | Keeps only elements matching a condition |
| `toList()` | Collects the stream back into a List |
| Method reference `Type::method` | Shortcut for `x -> Type.method(x)` |
| `Optional<T>` | Container that may or may not hold a value |
| `.orElse(null)` | Returns the value, or null if empty |
| `Long.parseLong(str)` | Converts String to Long (JWT stores numbers as strings) |
| Records | Immutable data classes (Java 16+) — not used yet but worth knowing |
| `final` field | Cannot be reassigned after constructor |
| Static nested class | Class inside a class, used for small DTOs like `RejectRequest` |

---

## 10. React

| Concept | What it is |
|---|---|
| Component | A reusable UI function returning JSX |
| Props | Arguments passed to a component |
| `useState` | Local component state that triggers re-render |
| `useEffect` | Runs code after render (side effects: fetching, subscriptions) |
| Dependency array `[]` | Empty = run once on mount. `[x]` = run when `x` changes |
| `async/await` | Promise-based async code that reads sequentially |
| Conditional rendering | `{loading ? <Spinner/> : <List/>}` |
| List rendering | `array.map(item => <div key={item.id}>`) |
| `key` prop | React's way to identify which item changed in a list |
| Controlled input | `value={state}` + `onChange={e => setState(e.target.value)}` |
| Optimistic UI | Update the UI before the server confirms |

---

## 11. HTTP & Fetch

| Concept | What it is |
|---|---|
| HTTP methods | GET (read), POST (create), PATCH (update), DELETE (remove) |
| Status codes | 200 OK, 201 Created, 400 Bad Request, 401 Unauthorized, 403 Forbidden, 404 Not Found, 500 Internal Error |
| `res.ok` | True if status is 200-299 |
| `res.json()` | Parses the response body as JSON |
| JSON body | `JSON.stringify({ reason: "..." })` |
| `Content-Type: application/json` | Header telling the server the body is JSON |

---

## 12. CORS

| Concept | What it is |
|---|---|
| CORS | Cross-Origin Resource Sharing — browser security rule for cross-origin requests |
| Origin | Protocol + host + port (`http://localhost:5173`) |
| Same origin | Same protocol + host + port. No CORS needed |
| Cross origin | Different port = cross origin = CORS check required |
| Preflight (OPTIONS) | Browser's automatic "may I?" request before the real one |
| `Access-Control-Allow-Origin` | Response header listing allowed origins |
| `Access-Control-Allow-Credentials` | Allows cookies to be sent cross-origin |
| Why not `*` | `*` + credentials is forbidden by browsers (security hole) |
| Vite proxy | Dev server forwards `/api` to the backend, avoiding CORS entirely |
| curl vs browser | curl ignores CORS. Browsers enforce it |

---

## 13. Docker

| Concept | What it is |
|---|---|
| Dockerfile | Instructions for building an image |
| Multi-stage build | Build in one image, run in a smaller one (Maven → JRE) |
| `docker-compose.yml` | Defines and orchestrates multiple containers |
| Service | A container definition in compose |
| Networks | Containers on the same network can reach each other by name |
| Service name as hostname | `http://auth-service:8888` works inside Docker, not on host |
| Port mapping | `"8890:8890"` = host:container |
| `depends_on` | Start order between services |
| `condition: service_healthy` | Wait until dependency passes its healthcheck |
| Volumes | Persistent data that survives container restarts |
| `docker compose down -v` | Stop containers AND delete volumes (nukes DB) |
| Environment variables | Config passed in, not hardcoded (`${POSTGRES_USER}`) |
| `.env` file | Local secrets, gitignored |

---

## 14. Database (PostgreSQL)

| Concept | What it is |
|---|---|
| `CREATE DATABASE` | Creates a new database |
| `NOT NULL` | Column cannot be null |
| `UNIQUE` | No two rows can share this value |
| `DEFAULT` | Value used if not specified on insert |
| `ALTER TABLE ... SET DEFAULT` | Adds a default to an existing column |
| `SELECT ... WHERE` | Filter rows by condition |
| `INSERT INTO ... VALUES` | Add a row |
| `UPDATE ... SET ... WHERE` | Modify existing rows |
| Boolean column | Stored as `t`/`f` (true/false) in psql |

---

## 15. Git

| Concept | What it is |
|---|---|
| Branch | Isolated line of development |
| `git add` | Stage changes for commit |
| `git commit` | Save a snapshot |
| `git push` | Upload commits to remote |
| `git pull` | Download and integrate remote commits |
| `git fetch` | Download without integrating |
| Merge vs rebase | Merge creates a merge commit. Rebase replays your commits linearly |
| Divergent branches | Local and remote both have commits — must reconcile before pushing |
| Merge conflict | Both sides changed the same lines. Git marks them with `<<<<<<<` |
| `git merge --abort` | Cancel a merge in progress |
| `.gitignore` | Files git should never track (`node_modules`, `target/`) |
| Conventional Commits | `feat:`, `fix:`, `chore:`, `refactor:` prefixes |

---

## 16. Project Architecture

| Concept | What it is |
|---|---|
| Port allocation | auth=8888, worker=8889, admin=8890, gateway=8080, frontend=5173, postgres=5432 |
| 3-layer admin flow | Controller (HTTP) → Service (logic + audit) → Client (HTTP out) |
| Audit log | Every admin action recorded: who, what, when, why |
| `admin_action_logs` table | Immutable record of moderation decisions |
| Route-based frontend | One file per page, wired through React Router |
| Nested routes | `/admin` parent with child routes for each page |

---

## 17. Interview-Ready Topics

| Concept | Why recruiters ask it |
|---|---|
| Monolith vs microservices | When to split, when not to |
| Database-per-service | Pros (independence) vs cons (no cross-service joins) |
| Service-to-service auth | How do internal calls authenticate? |
| Idempotency | What happens if Approve is clicked twice? |
| Circuit breaker | What if auth-service is down? |
| Distributed tracing | Which service in a chain is slow? |
| Rate limiting | Protecting public endpoints |
| API versioning | `/api/v1/...` vs `/api/v2/...` |
| Transaction boundaries | Can't span two databases |
| Caching | Where, and how to invalidate |

---

## Checklist: Can you explain each without looking at code?

- [ ] RestClient call chain (gateway → admin → auth → DB)
- [ ] Why DTOs are duplicated per service
- [ ] What `credentials: 'include'` does and why it's needed
- [ ] CORS vs Vite proxy — when to use which
- [ ] BCrypt vs encryption vs hashing
- [ ] What `ddl-auto=update` does and its risk
- [ ] Derived query method name → SQL translation
- [ ] Why `ParameterizedTypeReference` exists
- [ ] Docker service name resolution
- [ ] What happens when auth-service is down and admin clicks Approve