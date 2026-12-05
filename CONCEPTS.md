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

## 18. Frontend Tooling: Node.js, npm, and Vite

| Concept | What it is | How it appears here |
|---|---|---|
| Node.js | JavaScript runtime used to run frontend tools outside the browser | Runs Vite, ESLint, and other npm commands |
| npm | Node's package manager; installs dependencies and runs project scripts | `npm install`, `npm run dev`, `npm run build` |
| `package.json` | Lists dependencies and named scripts for a project | `frontend/package.json` defines the app's packages and commands |
| `package-lock.json` | Records resolved dependency versions so installs are reproducible | Keep it in sync when changing dependencies |
| `node_modules/` | Locally installed packages; generated by npm, not normally committed | Supplies Vite, React, and the app's libraries |
| Vite | Frontend development server and production build tool | Serves the React app during development and creates optimized build files |
| Vite dev server | Serves source files while you work | `npm run dev`; updates changed modules quickly with HMR |
| HMR | Hot Module Replacement; applies many edits without a full page reload | Speeds up the frontend development loop |
| Vite build | Bundles and optimizes frontend code for deployment | `npm run build` runs `vite build` |
| Vite plugin | Extends Vite for a particular tool or language | This project configures React and Tailwind CSS plugins in `vite.config.js` |
| Vite proxy | Forwards selected browser requests through the dev server | `/api` goes to the gateway; `/ws-chat` is proxied as a WebSocket |
| Environment variable | Configuration supplied outside source code | Vite's `envDir: "../"` reads frontend environment settings from the repository root |

Example commands, run from `frontend/`:

```sh
npm install       # install the dependencies from package.json
npm run dev       # start the Vite development server
npm run build     # create the production build
npm run lint      # check frontend source with ESLint
```

In the Docker network, the proxy can reach the gateway by its Compose service
name (`gateway`). A browser uses the Vite server's address, not that internal
Docker hostname.

---

## 19. JavaScript Promises and Async Work

| Concept | What it is | Example in this project |
|---|---|---|
| Promise | An object representing a result that may arrive later: fulfilled, rejected, or still pending | Network calls such as `fetch(...)` |
| `async` function | A function that always returns a Promise | `async function getMessages() { ... }` |
| `await` | Waits for a Promise inside an `async` function and gives its fulfilled value | `const response = await fetch(url)` |
| Rejection | A Promise's failure result; `await` throws it as an error | Handle with `try/catch`, or with `.catch(...)` |
| `try/catch/finally` | Handles an error and runs cleanup code whether the operation succeeds or fails | Set an error in `catch`; clear a loading indicator in `finally` |
| `Promise.all([...])` | Runs independent operations concurrently; rejects if any operation rejects | Useful when a page needs several API results |
| `Promise.allSettled([...])` | Waits for every operation and reports each success or failure separately | Used where partial success is useful |
| `fetch()` | Browser API for making HTTP requests; it resolves even for HTTP errors such as 404 | Check `response.ok` before treating the response as successful |
| `response.json()` | Asynchronously reads and parses a response body as JSON | `await response.json()` in `services/chatApi.js` |

```js
async function loadMessages() {
  try {
    const response = await fetch("/api/chat/conversations");
    if (!response.ok) throw new Error(`Request failed: ${response.status}`);
    return await response.json();
  } catch (error) {
    console.error("Could not load messages:", error);
    throw error;
  }
}
```

`await` makes asynchronous code easier to read; it does not block the browser
from handling other work. Also, `fetch()` does not throw just because the server
returned a non-2xx status, so check `response.ok`.

---

## 20. React Hooks and Rendering

| Concept | What it is | How it appears here |
|---|---|---|
| Hook | A React function for using state, effects, or other React features in a component | Hooks such as `useState` and `useEffect` are used throughout the pages |
| Hook rules | Call hooks at the top level of a component or custom hook, in the same order on every render | Do not call a hook inside a condition, loop, or event handler |
| `useState` | Stores UI state; its setter schedules a re-render | Form values, loading flags, errors, and selected records |
| Re-render | React calls a component again to produce UI using its latest props and state | A state setter updates the next rendered view |
| `useEffect` | Synchronizes a component with something outside rendering, such as a request or subscription | Load data or connect a socket when relevant values change |
| Effect dependencies | Values listed in the dependency array that cause the effect to re-run when changed | `[]` means no changing dependencies; it does not mean effects can never run again in development |
| Effect cleanup | Function returned by an effect to undo its setup | Unsubscribe and deactivate the chat client when leaving the component |
| `useRef` | Holds a mutable value between renders without itself triggering a re-render | Stores the active chat client and subscription |
| `useMemo` | Reuses a calculated value until its dependencies change | Can avoid repeating an expensive derived calculation |
| `useCallback` | Reuses a function until its dependencies change | Used for chat actions such as loading older messages |
| Custom hook | A function whose name starts with `use` and which can call other hooks | `useChatSocket` packages connection state and chat actions for components |
| `StrictMode` | Development-only checks that can expose unsafe side effects | The app is rendered inside `<StrictMode>` in `src/main.jsx` |

Example of state driving the UI:

```jsx
const [loading, setLoading] = useState(true);

useEffect(() => {
  loadData()
    .catch((error) => console.error("Could not load data:", error))
    .finally(() => setLoading(false));
}, []);
```

Effects are for synchronizing with external systems, not for every calculation.
For example, derive a display value during render when possible instead of
copying it into state with an effect.

---

## 21. JSX, Conditional Classes, and Tailwind CSS

| Concept | What it is | How it appears here |
|---|---|---|
| JSX | JavaScript syntax for describing UI with element-like tags | Components return JSX such as `<button>{children}</button>` |
| `className` | JSX property for setting an element's CSS classes | HTML's `class` attribute is written as `className` in JSX |
| Conditional rendering | Choosing what UI to show based on a value | `{loading ? "Loading…" : "Done"}` |
| Conditional class | Choosing CSS class strings based on props or state | `Button.jsx` uses a template literal and conditional expressions |
| Class-name utility | A helper library/pattern for combining class strings conditionally | Often called `classnames`, `clsx`, or `cn`; the current button uses plain JavaScript instead |
| Class Variance Authority (CVA) | Library for describing component class variants through options | It is listed as a frontend dependency; it is different from the `classnames` package |
| Tailwind CSS | Utility-first CSS framework; styles are composed from small classes in markup | Used in component class strings and configured through Vite's Tailwind plugin |
| Responsive/state variants | Tailwind prefixes that apply styles at breakpoints or states | For example, `md:flex` applies at medium screens and `hover:bg-slate-50` on hover |

Example of the project's conditional-class pattern:

```jsx
<button
  className={`rounded px-3 ${
    primary ? "bg-teal-700 text-white" : "bg-white text-slate-600"
  }`}
>
  Save
</button>
```

Some projects use a class-name utility to make this composition shorter. Do not
assume a package is used in source just because it is listed in `package.json`.

---

## 22. Frontend Routing and Protected Pages

| Concept | What it is | How it appears here |
|---|---|---|
| Client-side routing | Showing a page based on the URL without requesting a new HTML page for every route | `react-router-dom` maps paths in `src/App.jsx` |
| Route parameter | A variable part of a URL, such as `:workerId` | Used for worker profile URLs |
| Nested route | A child page rendered inside a parent route's layout | Admin pages are nested under `/admin` |
| `<Outlet />` | Placeholder where a nested route's element appears | `AdminLayout` renders its active child route through `<Outlet />` |
| Navigation hook | A hook that changes the current route from code | `useNavigate()` is used after actions such as sign-in |
| Route guard | UI logic that redirects or blocks a page based on session/role | `AuthRoute` checks the current user's role |
| Backend authorization | Server-side check that decides whether a request is allowed | Still required; hiding a frontend route is not a security boundary |

---

## 23. Chat: WebSockets and STOMP

| Concept | What it is | How it appears here |
|---|---|---|
| HTTP request | A request/response exchange, typically used for loading history or updating records | Chat conversation and message history use `fetch()` |
| WebSocket | A long-lived two-way connection for sending updates without polling | The chat client connects through `/ws-chat` |
| STOMP | A messaging protocol layered over a WebSocket connection | `@stomp/stompjs` subscribes to and publishes chat messages |
| Subscribe | Listen for messages sent to a destination | The chat hook subscribes to `/user/queue/messages` |
| Publish | Send a message to a server destination | The hook publishes to `/app/chat.send` |
| Reconnect | Re-establish a socket after a connection drops | The client has a reconnect delay and exposes connection status |
| Socket lifecycle | Create, subscribe, unsubscribe, and close a connection at the right times | `useChatSocket` starts the client in an effect and cleans it up on unmount |
| JSON serialization | Convert an object to JSON text for transport, or parse JSON text back to an object | `JSON.stringify()` when publishing; `JSON.parse()` when receiving |

Use HTTP for request/response operations such as loading earlier messages; use
the socket for messages that should arrive in real time.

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
- [ ] What npm and Vite each do, and how the Vite proxy reaches the gateway
- [ ] Why a Promise can reject while a `fetch()` response can still have a 404 status
- [ ] When to use `useState`, `useEffect`, `useRef`, and an effect cleanup
- [ ] How this frontend builds conditional class names
- [ ] Why a frontend route guard does not replace backend authorization
- [ ] Why chat uses both HTTP and a WebSocket connection