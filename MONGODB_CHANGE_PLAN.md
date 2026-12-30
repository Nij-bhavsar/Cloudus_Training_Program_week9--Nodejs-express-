# MongoDB Migration Plan

## Goal

Replace the process-local arrays with persistent MongoDB collections while keeping the existing Express API shape and business rules. This is a plan only; application code has not been changed.

The proposed implementation uses **Mongoose** for MongoDB connection management, document schemas, indexes, and ObjectId references. Existing route paths and response envelopes can remain in place. The current numeric IDs are an in-memory convention; MongoDB documents will use `_id` ObjectIds, so request validation and JWT identity need a coordinated change.

## Current request and persistence flow

```mermaid
flowchart LR
    C[Client / Postman] --> S[server.ts: load .env, start listener]
    S --> A[src/app.ts: Express app]
    A --> G[JSON parser and request logger]
    G --> R[Router under /api/*]
    R --> V[Request validation]
    V --> Auth[JWT authentication and role checks, where required]
    Auth --> Ctrl[Controller]
    Ctrl --> Arrays[(src/data/store.ts arrays)]
    Arrays --> Ctrl
    Ctrl -->|sendSuccess| C
    Ctrl -->|throw ApiError| E[Central error handler]
    E --> C
```

`auth` routes validate input and call the auth controller directly. Protected routers run authentication and role authorization before controller logic. Controllers currently own both business rules and array reads/writes. Restarting the process discards registrations and mutations.

## Proposed MongoDB request flow

```mermaid
flowchart LR
    C[Client / Postman] --> S[server.ts: load config]
    S --> DB[Connect to MongoDB]
    DB -->|connected| A[src/app.ts: start HTTP listener]
    DB -->|connection failure| Stop[Log startup failure and exit]
    A --> G[JSON parser and request logger]
    G --> R[Existing /api/* router]
    R --> V[Zod validation with ObjectId inputs]
    V --> Auth[JWT authentication and role checks]
    Auth --> Ctrl[Controller: business rules]
    Ctrl --> Model[Mongoose model / MongoDB query]
    Model --> Coll[(MongoDB collections)]
    Coll --> Model
    Model --> Ctrl
    Ctrl -->|sendSuccess| C
    Ctrl -->|throw ApiError or mapped DB error| E[Central error handler]
    E --> C
```

Connect before accepting requests so the API does not appear ready while storage is unavailable. Keep the existing centralized success and error response format; translate invalid ObjectIds, duplicate-key errors, and missing documents into the project’s existing API error conventions.

## Collection and relationship plan

| Collection | Fields and indexes to plan | References / behavior |
|---|---|---|
| `users` | `name`, normalized lowercase `email`, password hash, `role`, timestamps. Unique index on `email`. | Login queries by email; auth responses must omit the password hash. JWT `id` changes from a number to an ObjectId string. |
| `tickets` | `title`, `description`, `status`, `priority`, `createdBy`, `assignedTo`, timestamps. | `createdBy` and nullable `assignedTo` reference users. Existing ticket data has no `categoryId`, so category linkage is not part of the current model. |
| `categories` | `name`, timestamps. Consider a unique normalized name index if duplicate names should be rejected across concurrent requests. | No current ticket-to-category reference exists in `Ticket`; preserve this unless the API is intentionally expanded. |
| `comments` | `ticketId`, message, author/user reference if that ownership behavior is retained, timestamps. | `ticketId` references a ticket. Existing comments do not persist an author ID even though controller behavior uses the authenticated user; decide whether to add a user reference during migration. |
| `ticketHistory` | `ticketId`, action, old/new values, timestamp. | `ticketId` references a ticket. If history must survive ticket deletion, retain history and store a snapshot/reference policy; otherwise delete or cascade it deliberately. |

Use Mongoose timestamps or explicit timestamps consistently. Use `.select('-password')` or an equivalent serialization transform for user reads; never return password hashes. Apply `.lean()` to read-only paths where a plain object is sufficient, while keeping explicit serialization for `_id`/`id` compatibility.

## File change inventory for the implementation phase

### New files

| File | Planned responsibility |
|---|---|
| `src/config/database.ts` | Open and close the Mongoose connection from `MONGODB_URI`; report connection failures and connection lifecycle events. |
| `src/models/user.model.ts` | User schema, role validation, normalized email, unique email index, timestamps, and password-field serialization rules. |
| `src/models/ticket.model.ts` | Ticket schema, status/priority validation, user references, and timestamps. |
| `src/models/category.model.ts` | Category schema and chosen name uniqueness policy. |
| `src/models/comment.model.ts` | Comment schema, ticket reference, optional author reference, and timestamps. |
| `src/models/ticketHistory.model.ts` | Ticket history schema and ticket reference. |
| Optional `src/utils/objectId.ts` | Shared ObjectId parsing/validation helpers only if useful; Zod validators can also own this boundary. |

### Existing files to update

| File(s) | Planned changes |
|---|---|
| `package.json`, `package-lock.json` | Add Mongoose as a runtime dependency and refresh the lockfile. |
| `server.ts` | Connect to MongoDB before `app.listen`; handle connection failure and graceful shutdown. Keep environment loading before database configuration is read. |
| `.env.example` | Add `MONGODB_URI` (and optionally a database name if not embedded in the URI). Keep real credentials in ignored `.env` only. |
| `src/data/store.ts` | Remove runtime arrays after seed/migration data has been moved to MongoDB. Replace with a seed script or migration artifact if starter records are still needed. |
| `src/controllers/auth.controller.ts` | Replace array lookup and push with user model queries/creation; preserve bcrypt and JWT behavior; handle duplicate email index errors. |
| `src/controllers/user.controller.ts` | Convert all user list/read/create/update/delete operations to async model operations; preserve role filtering and password omission. |
| `src/controllers/ticket.controller.ts` | Convert ticket CRUD and scoped queries to model operations; create ticket history when ticket creation or updates require it. |
| `src/controllers/category.controller.ts` | Convert category CRUD to model operations; preserve duplicate checks and any in-use deletion policy if ticket/category linkage is later added. |
| `src/controllers/comment.controller.ts` | Query comments and ticket ownership through MongoDB; preserve authorization/visibility rules and define author persistence. |
| `src/controllers/ticketHistory.controller.ts` | Query history by history ID or ticket ID, applying the same user/agent scope currently derived from tickets. |
| `src/validators/user.validator.ts`, `ticket.validator.ts`, `category.validator.ts`, `comment.validator.ts`, `ticketHistory.validator.ts` | Change path IDs and reference IDs from positive numbers to valid MongoDB ObjectId strings. Keep numeric pagination fields numeric if/when query pagination exists. |
| `src/validators/auth.validator.ts` | No required database-specific change; ensure email normalization remains consistent with the unique index. |
| `src/Interfaces/user.interface.ts`, `ticket.interface.ts`, `category.interface.ts`, `comment.interface.ts`, `ticketHistory.interface.ts` | Replace numeric ID assumptions with Mongoose document/lean DTO types or ObjectId strings. Define response DTOs so MongoDB internals do not leak unintentionally. |
| `src/Interfaces/express.d.ts`, `src/middleware/auth.ts`, `src/controllers/auth.controller.ts` | Align authenticated `req.user.id` and JWT `id` claims with ObjectId strings. Update token payload checks and any user lookups that consume the claim. |
| `src/middleware/errorHandler.ts` | Map Mongoose validation/cast/duplicate-key failures to stable 400/409 responses without returning database internals. |
| `src/routes/*` | Route paths/middleware should mostly remain unchanged; review route/controller types after ID and async query changes. `agent.routes.ts` is currently not registered and appears empty, so it is not part of active routing. |
| `postman/Service-Desk-API.postman_collection.json` | Replace numeric IDs in examples/variables with ObjectId-shaped values and update any expected response ID fields. |
| `README.md` | Document MongoDB setup, environment variables, startup requirements, persistence behavior, seed procedure, and endpoint ID format. |
| `src/scripts/hashPasswords.ts`, `scripts/hashPasswords.ts` | These are password-hash helpers, not database seeders. Review whether both copies are still needed; add a separate idempotent seed script if the sample users/tickets should be inserted. |

## Migration sequence

1. **Choose the data contract:** use ObjectId strings in API path/body references and JWT claims, or preserve numeric public IDs with a separate unique field. This plan recommends ObjectIds to avoid introducing a second ID mapping layer.
2. **Add connection lifecycle and models:** create schemas/indexes and make server startup wait for a successful connection.
3. **Migrate auth and users:** these establish identity, unique email behavior, and the JWT ID format used by protected endpoints.
4. **Migrate tickets and history:** ensure ticket writes and history writes are consistent. Use a MongoDB transaction if the deployment supports it and both writes must be atomic; otherwise document recovery behavior.
5. **Migrate categories and comments:** preserve existing access rules and define comment author references and ticket deletion behavior.
6. **Update validators, types, and Postman examples:** change every route ID and cross-document reference together to prevent mixed number/ObjectId lookups.
7. **Seed and verify:** move starter data through an explicit seed script, make it safe to run more than once, and check register/login, protected CRUD, duplicate email, invalid ObjectId, missing record, and relationship behavior.
8. **Remove array storage and update docs:** remove `src/data/store.ts` imports only after every controller has moved to MongoDB.

## Decisions to confirm before implementation

- MongoDB deployment/connection string source and target database.
- Public ID format: ObjectId strings (recommended here) or retained numeric IDs.
- Whether starter records should be seeded automatically, manually, or not at all. The current sample password hashes have already been found not to match the sample passwords in the hash helper, so those credentials need regeneration if the seed data is kept.
- Whether comments should store author IDs; current data omits them while controller access rules depend on the authenticated user.
- Whether deleting a ticket should delete comments/history, be blocked, or leave records with a retained ticket snapshot.
- Whether category documents should be linked to tickets; the current ticket schema has no category field.

## Files inspected

The plan is based on the current `server.ts`, `src/app.ts`, all active route/controller/validator files, middleware, interfaces, `src/data/store.ts`, `package.json`, `tsconfig.json`, `.gitignore`, and the Postman collection. `README.md` is empty. The app currently mounts auth, category, ticket, comment, ticket-history, and user routers. The `agent.routes.ts` file is present but empty and not mounted.
