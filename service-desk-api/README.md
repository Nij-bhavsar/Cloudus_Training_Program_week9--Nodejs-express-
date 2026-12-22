# Service Desk API

A small Express API for creating and managing service desk tickets. Tickets are stored in a JavaScript array in memory; there is no database, authentication, or persistence layer.

## Contents

- [Project layout](#project-layout)
- [Request flow](#request-flow)
- [Run the API](#run-the-api)
- [Ticket data](#ticket-data)
- [Endpoints](#endpoints)
- [Function reference](#function-reference)
- [Middleware and errors](#middleware-and-errors)
- [Important behavior and limitations](#important-behavior-and-limitations)

## Project layout

```text
service-desk-api/
├── index.js                    # Express app setup and server startup
├── routes/
│   └── ticketRoutes.js         # Ticket URL and HTTP method mapping
├── controllers/
│   └── ticketController.js     # Request handling and ticket operations
├── data/
│   └── tickets.js              # In-memory starter ticket array
├── middleware/
│   ├── logger.js               # Logs completed HTTP requests
│   └── errorHandler.js         # Formats errors passed through Express
├── package.json
└── package-lock.json
```

## Request flow

```text
HTTP request
    │
    ▼
index.js: express.json() parses JSON request bodies
    │
    ▼
logger records the request start and waits for response finish
    │
    ▼
/api/tickets router matches method and path
    │
    ▼
ticket controller reads params/query/body and operates on data/tickets.js
    │
    ├── matched endpoint → controller sends a JSON response (or 204)
    └── unmatched path   → 404 error middleware chain
                               │
                               ▼
                         errorHandler formats the error
```

Express runs middleware in registration order. The JSON parser comes before the logger and routes, so `req.body` is available to ticket handlers. The ticket router is mounted at `/api/tickets`; the route paths in `ticketRoutes.js` are relative to that prefix. Unknown paths reach the final 404 middleware. Errors explicitly passed to `next(err)` reach the centralized error handler.

## Run the API

From this directory, install dependencies if needed and start the server:

```bash
npm install
npm start
```

For Node's watch mode during development:

```bash
npm run dev
```

The server listens on port `3000` and prints `http://localhost:3000` when it starts. The port is currently a constant in `index.js`, not read from an environment variable.

## Ticket data

Each ticket has this shape:

```json
{
  "id": 1,
  "subject": "Laptop is not starting",
  "description": "My laptop does not turn on.",
  "priority": "high",
  "status": "open"
}
```

- `id`: numeric identifier assigned by the API.
- `subject`: required, non-empty string; surrounding whitespace is trimmed on create and update.
- `description`: optional text; missing or falsey values are stored as an empty string on create/update.
- `priority`: one of `low`, `medium`, or `high` when creating or updating.
- `status`: one of `open`, `in-progress`, or `closed` when updating. New tickets start as `open`.

The initial array in `data/tickets.js` contains three example tickets. Controllers import this same array and mutate it directly.

## Endpoints

Base URL: `http://localhost:3000/api/tickets`

| Method | Path | Purpose | Success response |
| --- | --- | --- | --- |
| `GET` | `/api/tickets` | List tickets; optionally filter by query | `200` JSON array |
| `GET` | `/api/tickets/:id` | Read one ticket | `200` JSON ticket |
| `POST` | `/api/tickets` | Create a ticket | `201` JSON ticket |
| `PUT` | `/api/tickets/:id` | Replace editable fields on a ticket | `200` JSON ticket |
| `DELETE` | `/api/tickets/:id` | Delete a ticket | `204` empty response |

### List tickets

`GET /api/tickets`

Optional exact-match query filters can be combined:

```text
GET /api/tickets?status=open
GET /api/tickets?priority=high
GET /api/tickets?status=open&priority=high
```

The response is always an array, including when no tickets match. Filters are case-sensitive and are not validated against the allowed values; an unrecognized value simply normally returns an empty array.

### Read a ticket

`GET /api/tickets/:id`

Example: `GET /api/tickets/2`

- `200`: ticket object found by numeric ID.
- `404`: `{ "message": "Ticket not found" }` when no ticket has that ID.

### Create a ticket

`POST /api/tickets` with a JSON body:

```json
{
  "subject": "VPN access needed",
  "description": "Please enable access for my account.",
  "priority": "medium"
}
```

- `201`: newly created ticket, including its generated ID and `open` status.
- `400`: invalid or missing subject, or priority outside `low`, `medium`, `high`.

The body parser expects JSON. The handler reads `req.body || {}`, which also avoids destructuring an absent body value.

### Update a ticket

`PUT /api/tickets/:id` expects all editable fields:

```json
{
  "subject": "VPN access needed",
  "description": "Access works now; please close this request.",
  "priority": "medium",
  "status": "closed"
}
```

- `200`: updated ticket.
- `400`: subject, priority, or status fails validation.
- `404`: ticket ID does not exist.

Although the HTTP method is `PUT`, the handler requires `subject`, `priority`, and `status`, and sets `description` to an empty string if it is omitted or falsey. Treat this as a full replacement of those ticket fields rather than a partial update.

### Delete a ticket

`DELETE /api/tickets/:id`

- `204`: ticket removed; the response has no body.
- `404`: `{ "message": "Ticket not found" }` if the ID does not exist.

## Function reference

### `index.js`

- **`express()`** creates the Express application.
- **`express.json()` middleware** parses JSON request bodies and makes parsed data available on `req.body`.
- **`app.use(logger)`** installs request logging for requests that pass through the app.
- **`app.use("/api/tickets", ticketRoutes)`** mounts the ticket router under the API prefix.
- **Unknown-route middleware** creates an error with status `404` and passes it to Express with `next(error)`.
- **`app.listen(PORT, callback)`** starts the HTTP server on port `3000`; the callback logs the local URL.

### `routes/ticketRoutes.js`

Creates an Express router and connects each HTTP method/path to a controller function:

- `router.get("/", getAllTickets)` → `GET /api/tickets`
- `router.get("/:id", getTicketById)` → `GET /api/tickets/:id`
- `router.post("/", createTicket)` → `POST /api/tickets`
- `router.put("/:id", updateTicket)` → `PUT /api/tickets/:id`
- `router.delete("/:id", deleteTicket)` → `DELETE /api/tickets/:id`
- **`module.exports = router`** lets `index.js` mount these routes.

### `controllers/ticketController.js`

All five handlers use the shared `tickets` array imported from `data/tickets.js`.

- **`getAllTickets(req, res)`** reads `status` and `priority` from `req.query`, filters the array by exact equality for each supplied value, and returns the result with status `200`.
- **`getTicketById(req, res)`** converts `req.params.id` to a number, searches for a matching ticket, and returns it with `200`. If none exists, it sends a `404` JSON message.
- **`createTicket(req, res)`** reads `subject`, `description`, and `priority` from the request body. It validates a non-empty string subject and an allowed priority. It generates the next ID as one greater than the largest current ID (or `1` for an empty list), trims the subject, defaults description to `""`, sets status to `"open"`, pushes the ticket into the array, and responds with `201`.
- **`updateTicket(req, res)`** finds the numeric ID first, returning `404` if missing. It then validates a non-empty subject, allowed priority, and allowed status. On success it replaces subject, description, priority, and status on the existing object and returns it with `200`.
- **`deleteTicket(req, res)`** finds the array index for the numeric ID. If absent it sends `404`; otherwise it removes one array element with `splice` and sends `204` with no response body.
- **Controller exports** expose the handlers so the router can register them.

### `data/tickets.js`

Defines and exports the initial array of three sample ticket objects. Since it is an ordinary in-memory array, `push`, property assignment, and `splice` change the data seen by all requests handled by this running process.

### `middleware/logger.js`

- **`logger(req, res, next)`** records the request start time, then attaches a listener to the response's `finish` event.
- When the response finishes, the listener calculates elapsed milliseconds and logs method, original URL, status code, and duration.
- **`next()`** passes control to the next middleware or route handler immediately; logging does not delay the request.

### `middleware/errorHandler.js`

- **`errorHandler(err, req, res, next)`** logs the error message.
- If response headers were already sent, it delegates to Express with `next(err)` because it can no longer safely send a replacement response.
- Otherwise it uses `err.status` or defaults to `500`. It returns `{ "message": err.message }` for non-500 errors and the generic `{ "message": "Internal Server Error" }` for status `500`.
- Its four-argument signature marks it as Express error-handling middleware.

## Middleware and errors

The ticket handlers return their own JSON errors for expected cases such as invalid input and missing ticket IDs. Those responses do not pass through `errorHandler`; the handler is used for errors passed to `next(err)`, including the app's unknown-route error. A request to an unmatched URL therefore returns `404` with:

```json
{ "message": "Route not found" }
```

Unexpected errors that reach the middleware without a status return `500` with the generic message. The logger still logs completed error responses because it is registered before routing and listens for the response `finish` event.

## Important behavior and limitations

- Data is stored only in memory. Creating, editing, or deleting tickets does not update a file or database; restarting the process restores the three starter tickets.
- There is no authentication, authorization, pagination, or database validation.
- IDs are assigned from the largest currently stored ID plus one. Since deletions remove entries and the array is process-local, this is a simple demo strategy rather than durable ID generation.
- `PUT` requires all fields checked by its validation. It is not a partial update endpoint.
- `description` is not type-checked: values other than falsey values can be stored as supplied.
- ID strings are converted with `Number()`. Non-numeric IDs will not match an existing numeric ticket and return the ticket-not-found response.
- Validation errors and missing-ticket errors are sent directly by the controller; the central error handler handles errors passed through Express middleware flow.
