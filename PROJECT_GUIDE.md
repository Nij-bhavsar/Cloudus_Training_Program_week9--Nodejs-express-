# Week 9 Service Desk API: Learn, Build, Submit

This guide is a build plan, not a finished project. Use the sample Category controller to learn one controller pattern, then write the other modules yourself. Before submitting any code, make sure you can explain what each line does and change it without copying blindly.

## 1. What you are building

You are building an Express API for a small service desk. A client (for example, Postman or a future frontend) sends an HTTP request. Express matches a route, middleware checks or prepares the request, a controller applies the business rules, in-memory arrays hold the data, and the server sends a JSON response.

### Modules at a glance

| Module | Main responsibility | Typical routes/files |
|---|---|---|
| Auth | Learning-stage registration, login, and logout behavior. | `src/routes/auth.routes.ts`, `src/controllers/auth.controller.ts` |
| Users | Profile read/update, user lookup, and role update. | `src/routes/user.routes.ts`, `src/controllers/user.controller.ts` |
| Tickets | Ticket CRUD, filtering, search, pagination, assignment, status changes, and history. | `src/routes/ticket.routes.ts`, `src/controllers/ticket.controller.ts` |
| Categories | Category CRUD and protection against deleting categories used by tickets. | `src/routes/category.routes.ts`, `src/controllers/category.controller.ts` |
| Comments | Comment add/list/update/delete and ticket/comment relationship checks. | `src/routes/comment.routes.ts`, `src/controllers/comment.controller.ts` |
| Agents and Status | Assigned-ticket views, agent assignment, status transitions, and status history. | `src/routes/agent.routes.ts`, ticket and agent controllers |
| Cross-cutting | App setup, global middleware, shared store/helpers, validation, authentication boundary, logging, and centralized errors. | `src/app.ts`, `server.ts`, `src/middleware/*`, `src/data/store.ts`, `src/utils/*` |

### Request flow diagram

```mermaid
flowchart LR
    Client[Postman or frontend] -->|HTTP request| Server[server.ts]
    Server --> App[src/app.ts]
    App --> Global[Global middleware: JSON parser and logger]
    Global --> Route[Module router]
    Route --> RouteMiddleware[Route/validation/auth middleware]
    RouteMiddleware --> Controller[Controller]
    Controller -->|Read or change| Store[(In-memory store)]
    Store --> Controller
    Controller -->|Success response| Response[JSON response]
    Controller -->|Error passed to next| ErrorHandler[Central error handler]
    RouteMiddleware -->|Error passed to next| ErrorHandler
    ErrorHandler --> Response
    Response --> Client
```

The storage is temporary: restarting Node clears all records. That is expected for this week. Do not add MySQL or Prisma.

## 2. Topics to learn, in this order

### JavaScript and TypeScript foundations

- `const` and `let`, strings, numbers, arrays, objects, and functions.
- Array methods: `find`, `findIndex`, `filter`, `map`, and `some`.
- Object spread (`{ ...oldValue, ...changes }`) and destructuring.
- ES6 modules: `import` and `export` in this TypeScript project.
- Basic TypeScript types and interfaces, plus Express request/response types.
- Node.js ES module resolution: TypeScript source imports use `.js` suffixes (for example, `./routes/category.routes.js`) even though the source file is `category.routes.ts`.
- Dates with `new Date().toISOString()`.
- Errors and `try/catch`; understand when Express catches an error and when `next(error)` is needed.

**Practice check:** Given an array of tickets, find one by ID, filter open tickets, update one object, and remove one object. Be able to explain why `find()` returns `undefined` when there is no match.

### HTTP and REST

- Request parts: method, URL/path parameters, query parameters, headers, and JSON body.
- Methods: `GET` reads, `POST` creates, `PUT` replaces/updates a resource, and `PATCH` changes selected fields, `DELETE` removes.
- Status codes: `200` success, `201` created, `204` success without a body, `400` invalid input, `401` unauthenticated, `403` forbidden, `404` missing record, and `500` unexpected server error.
- JSON request and response formats, resource IDs, and consistent response shapes.

**Practice check:** Explain the difference between `/api/tickets/42` and `/api/tickets?status=open&page=2`.

### Express structure

- `express.json()` parses JSON bodies.
- A router groups endpoint definitions. A route should connect a method/path to middleware and a controller function, not contain all business logic.
- Middleware receives `(req, res, next)`. It can log, validate, authenticate, or pass control onward with `next()`.
- A controller reads validated request data, applies rules, and returns a response.
- A central error handler has four parameters: `(err, req, res, next)` and should be registered after routes. Controllers pass errors to it instead of building their own error response JSON.
- A shared success-response helper keeps success payloads in one shape. The central error handler owns the error payload shape.

**Practice check:** Trace one request from `src/app.ts` through its route and controller. Explain why route registration order matters for middleware.

### In-memory data and business rules

- Keep arrays in `src/data/store.ts`; controllers import those same arrays.
- Use one ID strategy consistently (the supplied `src/utils/generatedId.ts` may already provide one; inspect it before using it).
- Set `createdAt` when creating a record and update `updatedAt` when changing it.
- Check related data before deleting (for example, a category referenced by a ticket).
- Define valid values centrally or in a clear constant, such as ticket priorities and statuses.

### Validation, errors, and API testing

- Validate required fields, types, allowed values, IDs, email format, and pagination values before changing data.
- Return `400` for malformed/invalid inputs and `404` when a well-formed ID does not identify a record.
- Use the response helper consistently if it exists. Never send passwords or stack traces to clients.
- In Postman, test a success and relevant failure for every endpoint. Save the collection and export it to the required JSON file.

### Your API response contract

Use one JSON format everywhere. A success has `success`, `message`, and `data`; an error has `success` and `message`. An error may also include a safe `details` value for field-level validation messages, but do not send stack traces or internal implementation details.

```json
{
  "success": true,
  "message": "Ticket created successfully",
  "data": { "id": "ticket-id", "subject": "Unable to login" }
}
```

```json
{
  "success": false,
  "message": "Subject is required"
}
```

Create small shared helpers in `src/utils/response.ts`, for example `sendSuccess(res, statusCode, message, data)` and `sendError(res, statusCode, message, details)`. `sendError` is called by the central error handler, not repeated by each controller. Keep the chosen function names consistent with their exports/imports.

For expected client errors (bad input, missing record, duplicate email), pass an error with an HTTP status to the central handler. A simple learning-friendly pattern is a small `ApiError` class in `src/utils/ApiError.ts` that stores `statusCode` and `message`; create one with `new ApiError(400, 'Subject is required')`, then pass it to `next(error)`. Unexpected errors should also reach the central handler; if they have no valid client status code, respond with `500` and a generic message such as `Internal server error`.

The central handler should:

1. Choose the supplied valid `statusCode`, or use `500` for an unknown error.
2. Return the same error JSON shape for every failure.
3. Avoid exposing `error.stack`, database details, secrets, or raw unexpected error messages to the client.
4. Log unexpected errors on the server if appropriate, then send the safe client response.

Do not both send an error response in the controller and call `next(error)`: that can attempt to send two responses. A controller either returns a success response through the helper or forwards an error to the handler.

Here is a minimal implementation pattern. Type and understand it, then fit it to your existing files:

```ts
// src/utils/response.ts
import type { Response } from "express";

export function sendSuccess(res: Response, statusCode: number, message: string, data?: unknown) {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
  });
}

export function sendError(res: Response, statusCode: number, message: string) {
  return res.status(statusCode).json({
    success: false,
    message,
  });
}
```

```ts
// src/utils/ApiError.ts
export class ApiError extends Error {
  constructor(public statusCode: number, message: string) {
    super(message);
  }
}
```

```ts
// src/middleware/errorHandler.ts
import type { ErrorRequestHandler } from "express";
import { sendError } from "../utils/response.js";

const errorHandler: ErrorRequestHandler = (err, req, res, next) => {
  // If a response has already started, let Express finish its default handling.
  if (res.headersSent) return next(err);

  const statusCodeCandidate = (err as { statusCode?: unknown }).statusCode;
  const isExpectedClientError =
    typeof statusCodeCandidate === "number" &&
    Number.isInteger(statusCodeCandidate) &&
    statusCodeCandidate >= 400 &&
    statusCodeCandidate < 500;
  const statusCode =
    typeof statusCodeCandidate === "number" && isExpectedClientError
      ? statusCodeCandidate
      : 500;
  const message = isExpectedClientError ? err.message : 'Internal server error';

  if (statusCode === 500) {
    // Log details on the server only. Never send err.stack to the client.
    console.error(err);
  }

  return sendError(res, statusCode, message);
};

export default errorHandler;
```

Register this handler after all routers in `src/app.ts`. This sample intentionally returns only a `message` for errors. If you add a `details` field for validation, update `sendError` and keep that field safe and consistent across endpoints.

### Authentication boundary for this week

Build the required registration/login learning flow and do not return or store plain-text passwords. The brief explicitly defers production password hashing, secure JWT authentication, full role authorization, internal-comment protection, and security testing to a later authentication week. Keep those limitations clear in the README. Do not claim an endpoint is protected if the current middleware does not actually authenticate a caller.

## 3. Understand the project folders

The workspace uses TypeScript ES modules: source files are under `src/**/*.ts`, `server.ts` starts the app, `tsconfig.json` configures compilation, and `npm run build` emits JavaScript to `dist/`. Several source files may be empty scaffolds. Fill existing files and adjust the layout only when you can explain the benefit.

| Location | Responsibility |
|---|---|
| `server.ts` | Starts listening on a port; keep app setup elsewhere. |
| `src/app.ts` | Creates the Express app, installs global middleware, mounts routers, then the error handler. |
| `src/routes/*.routes.ts` | Maps HTTP method/path to middleware and controller function. |
| `src/controllers/*.controller.ts` | Implements endpoint behavior and business rules. |
| `src/data/store.ts` | Shared in-memory arrays (users, tickets, categories, comments, history). |
| `src/middleware/logger.ts` | Logs method, URL, status, and elapsed time. |
| `src/middleware/validateRequest.ts` | Reusable request validation helpers or middleware. |
| `src/middleware/auth.ts` | Learning-stage auth boundary; document its limits. |
| `src/middleware/errorHandler.ts` | Converts unexpected errors into clean JSON. |
| `src/utils/response.ts` | Keeps success/error response structure consistent. |
| `src/utils/ApiError.ts` | Optional small error class carrying a safe HTTP status and message to the central handler. |
| `src/utils/generatedId.ts` | ID creation helper; inspect and use consistently. |
| `postman/` | Exported collection organized into module folders. |
| `README.md` | Setup, run instructions, endpoints, limitations, and architecture explanation. |

Before changing files, open them and inspect the current state. This repository has `generatedId.ts` (singular), so use that exact filename unless you deliberately rename both the file and imports.

## 4. Build sequence and 5-day schedule

Assume Monday is Day 1. If you have only four days, combine Day 4 and Day 5 and reserve the final hours for a clean run-through and submission.

### Day 1 — Setup, request flow, and first CRUD

1. Read this guide and inspect every existing source file. Note which files are empty and which helpers already work.
2. Confirm `npm run dev` or `npm start` runs the server and that `src/app.ts` is exported/imported correctly.
3. Implement global JSON parsing, logger, route mounting, and central error handling.
4. Complete Categories first using the example below. Add its routes and test create/list/get/update/delete in Postman.
5. Write down the route-to-controller flow in your own words.

**End-of-day result:** server starts, category CRUD works, consistent responses, and one Postman folder exists.

### Day 2 — Tickets

1. Define the ticket object shape exactly once: `id`, `subject`, `description`, `categoryId`, `priority`, `status`, `customerId`, `assignedAgentId`, `createdAt`, `updatedAt`.
2. Write create, list, get-by-ID, update, and delete controller functions.
3. Add `status` and `priority` filters, subject search, and pagination using query parameters.
4. Decide and document what happens when page/limit is missing, invalid, or beyond the available results.
5. Test valid, missing-field, invalid-enum, unknown-ID, and pagination cases.

**End-of-day result:** ticket CRUD and filtering work against the in-memory store.

### Day 3 — Users, registration/login, and profiles

1. Define the user fields and role values. Never include password data in a response.
2. Implement registration: validate name/email/password requirements, normalize email consistently, reject duplicates, and create the user.
3. Implement the learning login flow and logout behavior supported by your chosen in-memory design. Clearly document its security limits.
4. Implement profile read/update. Follow the stated learning scope; do not pretend role checks are complete unless you implement and test them.
5. Test duplicate email, invalid email, missing fields, failed login, and profile update.

**End-of-day result:** user endpoints have understandable request/response behavior and failure tests.

### Day 4 — Comments, assignment, status, and history

1. Add comments with `ticketId`, `userId`, `message`, `isInternal`, and `createdAt`.
2. Implement comment list/add/edit/delete and validate that referenced ticket/comment exists.
3. Implement assignment: validate ticket and agent IDs, then update the ticket.
4. Implement allowed status transitions. Write down the transition map before coding; reject transitions outside it.
5. On each successful status change, append a history record with ticket ID, old status, new status, actor ID if available, and timestamp.
6. Remember internal comment visibility and role enforcement are a later security boundary in this week's brief. Document the limitation honestly.

**End-of-day result:** remaining required module behavior is implemented and the relationships between records are checked.

### Day 5 — Verify, document, and submit

1. Walk every endpoint in the brief and mark it implemented, tested, or clearly deferred by the Week 9 boundary.
2. In Postman, test every endpoint at least once successfully and add relevant failure cases. Save and export the collection JSON under `postman/`.
3. Restart the server and confirm data resets; mention this in README.
4. Finish README: install/run commands, endpoint table, sample requests/responses, architecture explanation, data reset behavior, and authentication limitations.
5. Capture the required request/response screenshots.
6. Check `.gitignore`; make sure `.env` is not committed. Keep `.env.example` safe and free of secrets.
7. Create/push your feature branch and open a PR. In the PR description, explain middleware, routes, controllers, error handling, and any incomplete scope.
8. Practice explaining one create endpoint, one validation failure, and one relationship rule without reading the code line-by-line.

## 5. Worked example: Category controller

This is one starter controller, not the whole application. Study it, type it yourself, and verify your `store.ts`, ID helper, response helper, error class, and route imports before adapting it. The sample assumes `store.ts` exports shared `categories` and `tickets` arrays; `generatedId.ts` exports `generateId`; `response.ts` exports `sendSuccess`; and `ApiError.ts` exports `ApiError`. If your helpers use different names or shapes, adjust imports and explain the adjustment.

Create or fill `src/controllers/category.controller.ts`:

```ts
import type { NextFunction, Request, Response } from "express";
import { categories, tickets } from "../data/store.js";
import { generateId } from "../utils/generatedId.js";
import { sendSuccess } from "../utils/response.js";
import { ApiError } from "../utils/ApiError.js";

// POST /api/categories
export function createCategory(req: Request, res: Response, next: NextFunction) {
  try {
    const name = typeof req.body.name === "string" ? req.body.name.trim() : "";
    if (!name) return next(new ApiError(400, "Category name is required"));

    const duplicate = categories.some(
      (category) => category.name.toLowerCase() === name.toLowerCase()
    );
    if (duplicate) {
      return next(new ApiError(400, "A category with this name already exists"));
    }

    const now = new Date().toISOString();
    const category = { id: generateId(), name, createdAt: now, updatedAt: now };
    categories.push(category);
    return sendSuccess(res, 201, "Category created successfully", category);
  } catch (error) {
    return next(error);
  }
}

// The remaining category actions follow the same TypeScript ES module pattern:
// type handlers with Request/Response/NextFunction, validate, apply rules,
// update shared arrays, and call sendSuccess or next(new ApiError(...)).
export function getCategories(_req: Request, res: Response) {
  return sendSuccess(res, 200, "Categories retrieved successfully", categories);
}
```

### How to connect the example

Your route file should import these functions and map them to the required paths. Example shape (write/adapt this in `src/routes/category.routes.ts`):

```ts
import { Router } from "express";
import { createCategory, getCategories } from "../controllers/category.controller.js";

const router = Router();
router.post("/", createCategory);
router.get("/", getCategories);

export default router;
```

Then mount the router once in `src/app.ts` at `/api/categories`. Do not mount both the route and the full path in the route file, or the URL may accidentally become `/api/categories/api/categories`.

### Trace one request

For `POST /api/categories` with `{ "name": "Billing" }`:

1. `express.json()` parses the request body.
2. The logger records the request and later the status/time.
3. The mounted category router matches `POST /`.
4. `createCategory` trims and validates the name.
5. It checks for a duplicate, builds a record, and pushes it into the shared array.
6. It returns HTTP `201` through the shared success helper. If validation fails, it passes an `ApiError` to `next`; if an unexpected error occurs, `next(error)` sends it to the central handler. The handler formats both kinds of errors using the shared error shape.

### Adapt this pattern to another controller

For each endpoint, answer these questions before writing code:

1. Which route/method is it, and where does each input come from (`params`, `query`, or `body`)?
2. What must be validated before storage changes?
3. What business rule or related record must be checked?
4. Which status code applies for success, invalid input, and missing data?
5. Which fields are created or updated, and should timestamps change?
6. What Postman request proves success? What request proves the failure rule?

Then copy the *shape* of the work (find/validate/change/respond), not the category-specific rules. Tickets need filters and pagination; comments need ticket/comment relationships; users need private-field handling; status changes need allowed transitions and history.

## 6. Endpoint planning checklist

Use the brief as the source of truth. Create a checklist in your notes or README and mark each item when implemented and tested.

- **Auth:** register, login, logout.
- **Users:** own profile read/update, user-by-ID, role update (observe the stated authorization learning boundary).
- **Tickets:** create, list, get, update, delete, status/priority filters, subject search, pagination.
- **Categories:** create, list, get, update, delete with in-use protection.
- **Comments:** add/list/update/delete; internal comment behavior and authorization limitations must be stated accurately.
- **Agents/status:** assign agent, list assigned tickets, update status with transition validation, status history.
- **Cross-cutting:** logger, validation, central error handler, consistent JSON, Postman success and failure tests.

## 7. Postman and submission checklist

The starter collection is included at `postman/Service-Desk-API.postman_collection.json`. Import it into Postman, then use the request catalog below to understand what every request does and add/run the failure variants. It has folders named **Auth**, **Users**, **Tickets**, **Categories**, **Comments**, and **Agents and Status**, plus collection variables for the server address and record IDs.

### Collection variables and request setup

Add these collection variables:

| Variable | Initial value | How to use it |
|---|---|---|
| `baseUrl` | `http://localhost:3000` | Change the port if your server listens elsewhere. |
| `customerId` | `replace-after-register` | Copy an ID from a user response. |
| `agentId` | `replace-with-agent-id` | Use a user whose role is `agent`; seed one if your learning API needs it. |
| `ticketId` | `replace-after-create-ticket` | Copy an ID from ticket creation. |
| `categoryId` | `replace-after-create-category` | Copy an ID from category creation. |
| `commentId` | `replace-after-create-comment` | Copy an ID from comment creation. |
| `userId` | `replace-with-user-id` | Copy a user ID for admin-style lookup/update demonstrations. |

For every request that has a JSON body, select **Body → raw → JSON** and set `Content-Type: application/json`. Example URL format: `{{baseUrl}}/api/tickets`. Run create requests before dependent requests and replace the placeholder variables with real IDs returned by your API. Since storage is in memory, restart clears these IDs and records. Do not configure a bearer token unless your own learning implementation actually issues and verifies one.

The tests below are behavioral checks, not requirements to copy a particular response beyond the documented response contract. Every success should use `{ "success": true, "message": "...", "data": ... }`; every error should use `{ "success": false, "message": "..." }`. Use Postman's **Tests** tab for checks such as `pm.response.to.have.status(201)` and `pm.expect(pm.response.json().success).to.eql(true)`. For each relevant failure request, check the expected status and `success === false`.

### Auth folder

| Request | Method and URL | JSON body | Check in Postman |
|---|---|---|---|
| Register customer | `POST {{baseUrl}}/api/auth/register` | `{ "name": "Asha Rao", "email": "asha@example.com", "password": "LearnDesk9!", "role": "customer" }` | Expect `201`; data contains user details but no password. Then repeat the same email and expect `400`. Also try malformed email and missing password; expect `400`. |
| Login | `POST {{baseUrl}}/api/auth/login` | `{ "email": "asha@example.com", "password": "LearnDesk9!" }` | Expect `200`; no password in response. Try wrong password and unknown email; expect `401` (or the documented auth failure status, consistently). |
| Logout | `POST {{baseUrl}}/api/auth/logout` | Usually `{}` or no body, matching your design | Expect the documented success response. Also try without any login/session context and document the learning behavior; logout is not meaningful unless your implementation has session/token state. |

### Users folder

| Request | Method and URL | JSON body | Check in Postman |
|---|---|---|---|
| Get my profile | `GET {{baseUrl}}/api/users/me` | None | Expect `200`; profile has no password. If auth middleware is implemented, try without credentials and expect `401`. |
| Update my profile | `PUT {{baseUrl}}/api/users/me` | `{ "name": "Asha R.", "phone": "555-0101", "profile": "Customer needing account support" }` | Expect `200` and updated fields. Try invalid field types or an empty required name and expect `400`. |
| Get user by ID | `GET {{baseUrl}}/api/users/{{userId}}` | None | Expect `200` for a real ID and no password in data. Try an unknown ID and expect `404`. Admin-only authorization is part of the brief but full role authorization is a later learning boundary; document what your current implementation enforces. |
| Update user role | `PATCH {{baseUrl}}/api/users/{{userId}}/role` | `{ "role": "agent" }` | Expect `200` and the changed role. Try an unsupported role and expect `400`; unknown user should be `404`. Document admin authorization limitations accurately. |

### Tickets folder

| Request | Method and URL | JSON body/query | Check in Postman |
|---|---|---|---|
| Create ticket | `POST {{baseUrl}}/api/tickets` | `{ "subject": "Unable to log in", "description": "Password reset does not arrive", "categoryId": "{{categoryId}}", "priority": "high", "customerId": "{{customerId}}" }` | Expect `201`; ticket has initial status `open`, timestamps, and an ID. Try missing subject, invalid priority, and an unknown category ID; expect `400` for invalid data/references. |
| List tickets | `GET {{baseUrl}}/api/tickets` | None | Expect `200` and an array in `data`. |
| Filter/search/paginate tickets | `GET {{baseUrl}}/api/tickets?status=open&priority=high&search=login&page=1&limit=10` | Query string shown | Expect `200`; verify returned records match filters/search and pagination metadata or documented response shape. Try `page=0`, a negative page, or nonnumeric limit and expect `400`. Test each filter independently too. |
| Get ticket | `GET {{baseUrl}}/api/tickets/{{ticketId}}` | None | Expect `200` for an existing ticket. Unknown ID should return `404`. |
| Update ticket | `PUT {{baseUrl}}/api/tickets/{{ticketId}}` | `{ "subject": "Login reset email missing", "description": "Still not receiving the email", "priority": "medium" }` | Expect `200`, updated values, and a changed `updatedAt`. Try invalid priority and unknown ID; expect `400` and `404` respectively. |
| Delete ticket | `DELETE {{baseUrl}}/api/tickets/{{ticketId}}` | None | Expect successful deletion (commonly `200` with data or `204` without a body; choose one convention). A second delete should return `404`. Run this after comment/history checks if deletion removes related records. |

### Categories folder

| Request | Method and URL | JSON body | Check in Postman |
|---|---|---|---|
| Create category | `POST {{baseUrl}}/api/categories` | `{ "name": "Billing" }` | Expect `201`; save returned ID as `categoryId`. Try missing/blank name and duplicate name; expect `400`. |
| List categories | `GET {{baseUrl}}/api/categories` | None | Expect `200` and a `data` array. |
| Get category | `GET {{baseUrl}}/api/categories/{{categoryId}}` | None | Expect `200` for a real ID; unknown ID should return `404`. |
| Update category | `PUT {{baseUrl}}/api/categories/{{categoryId}}` | `{ "name": "Billing Support" }` | Expect `200` with updated name/timestamp. Try blank name, duplicate name, and unknown ID. |
| Delete category | `DELETE {{baseUrl}}/api/categories/{{categoryId}}` | None | First create a ticket that references this category and expect deletion to fail with `400`. Then test deletion of an unused category and expect success; repeat and expect `404`. |

### Comments folder

| Request | Method and URL | JSON body | Check in Postman |
|---|---|---|---|
| Add public comment | `POST {{baseUrl}}/api/tickets/{{ticketId}}/comments` | `{ "userId": "{{customerId}}", "message": "I can provide more details", "isInternal": false }` | Expect `201`; save returned ID as `commentId`. Try blank message and unknown ticket ID; expect `400` and `404`. |
| Add internal comment (agent exercise) | `POST {{baseUrl}}/api/tickets/{{ticketId}}/comments` | `{ "userId": "{{agentId}}", "message": "Check mail delivery logs", "isInternal": true }` | Expect success if your learning scope accepts it. Full agent role checks and customer hiding of internal comments are explicitly deferred in the brief; don't claim those protections unless implemented and tested. |
| List ticket comments | `GET {{baseUrl}}/api/tickets/{{ticketId}}/comments` | None | Expect `200` and comments for that ticket. Try unknown ticket and expect `404`. If you implement role filtering, test that a customer never receives internal comments. |
| Update own comment | `PUT {{baseUrl}}/api/comments/{{commentId}}` | `{ "message": "Additional details: this affects two users" }` | Expect `200` and changed message. Try blank message and unknown comment ID. If ownership checks are implemented, test another user's comment is denied. |
| Delete own comment | `DELETE {{baseUrl}}/api/comments/{{commentId}}` | None | Expect successful deletion. Repeat and expect `404`. If ownership checks are implemented, test another user's comment is denied. |

### Agents and Status folder

| Request | Method and URL | JSON body/query | Check in Postman |
|---|---|---|---|
| Assign ticket | `PATCH {{baseUrl}}/api/tickets/{{ticketId}}/assign` | `{ "agentId": "{{agentId}}" }` | Expect `200`; ticket's `assignedAgentId` matches. Try unknown ticket/agent IDs and expect `404` or a documented `400` for invalid reference. Admin authorization is subject to the stated learning boundary. |
| List my assigned tickets | `GET {{baseUrl}}/api/agents/me/tickets` | No body; provide auth context only if implemented | Expect `200` and tickets assigned to the current agent. If the learning version has no real identity/session, document how the agent is selected for this exercise instead of faking protected behavior. |
| Update ticket status | `PATCH {{baseUrl}}/api/tickets/{{ticketId}}/status` | `{ "status": "in_progress" }` | Expect `200` and updated status. Try an unsupported status and an invalid transition (for example, closed → in_progress if your transition map disallows it); expect `400`. |
| Get status history | `GET {{baseUrl}}/api/tickets/{{ticketId}}/history` | None | Expect `200`; after a status update, history should include the prior and new status with timestamps. Unknown ticket should return `404`. |

### Suggested run order

1. Create a category and copy its ID into `categoryId`.
2. Register a customer and copy the returned ID into `customerId`. Create or seed an agent and set `agentId`.
3. Create a ticket using the category/customer IDs, then copy its ID into `ticketId`.
4. Add public/internal comments, list and update a comment, and save `commentId`.
5. Assign the ticket, update its status, then retrieve history and assigned tickets.
6. Test category deletion while a ticket uses it; confirm rejection. After deleting the ticket, test deleting the unused category.
7. Run remaining invalid-input and unknown-ID cases. Keep screenshots of representative success and failure requests.

After you add any failure variants or response test scripts, export the finished collection from Postman as **Collection v2.1** to `postman/Service-Desk-API.postman_collection.json`. Confirm it still contains all six folders and the requests above. Do not include real credentials or secrets in collection variables.

Organize Postman folders by module: Auth, Users, Tickets, Categories, Comments, and Agents/Status. Give requests clear names and save example response screenshots requested by the brief. Include failure tests such as duplicate email, invalid priority, missing subject, unknown ID, invalid page, and deleting a category used by a ticket.

Before opening your PR, confirm:

- `npm run build` compiles TypeScript ES modules to `dist/`, and `npm start` runs the compiled app from a fresh terminal.
- `npm run dev` runs the TypeScript source in watch mode during development.
- All routes return JSON with the agreed response shape.
- Missing records return `404`; invalid request data returns `400`.
- Unexpected errors go through the central handler; no stack traces reach clients.
- Passwords are never returned. `.env` is ignored and not committed.
- Data is stored in shared arrays and resets on process restart.
- The Postman collection JSON is included.
- README has setup, run steps, endpoint documentation, architecture explanation, scope/security limits, and sample responses.
- Your PR description explains what you built and what you learned.

## 8. Self-check questions

If you can answer these in your own words, you understand the core project:

1. What is the difference between a route and a controller?
2. Why does a controller call `next(error)` in its `catch` block?
3. Why should validation happen before pushing/updating an array record?
4. Why does deleting an in-use category break the data model?
5. Why does the server lose records after restart?
6. Which inputs belong in `req.params`, `req.query`, and `req.body`?
7. What should a client receive for an invalid priority, an unknown ticket ID, and an unexpected exception?
8. How does your status history prove that a ticket changed from one state to another?
9. Which security guarantees are intentionally outside this week's learning scope?
10. Can you create one similar controller from a blank file and explain every line?

Use this guide to structure your learning. Your strongest submission is code you can explain, debug, and modify yourself.
