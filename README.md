# service-desk-api-project

A REST API for managing service desk users, categories, support tickets, ticket comments, and ticket history. The API is built with **TypeScript**, **Express 5**, **MongoDB/Mongoose**, and **Zod**. It uses **bcrypt** for password hashing and **JWT** for authentication.

## Features

- User registration and login with hashed passwords and JWT tokens.
- Role-based access for `admin`, `agent`, and `user` accounts.
- Category management.
- Ticket creation, reading, updates, and admin deletion.
- Comments on tickets.
- Ticket history records created when tickets are created or changed.
- Request validation and consistent JSON success/error responses.

## Requirements

- Node.js and npm
- A MongoDB database (local or hosted)

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create a `.env` file in the project root. Use `.env.example` as a starting point and provide the MongoDB connection string:

   ```env
   PORT=3000
   MONGODB_URI=mongodb://127.0.0.1:27017/service-desk-api
   JWT_SECRET=replace_with_a_long_random_secret
   JWT_EXPIRES_IN=1h
   ```

   `MONGODB_URI` and `JWT_SECRET` are required. Keep real credentials and secrets in `.env`; do not commit them.

3. Start the development server:

   ```bash
   npm run dev
   ```

   The server connects to MongoDB before listening. By default, it is available at `http://localhost:3000`.

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Run the API with `tsx watch` for development. |
| `npm run build` | Compile TypeScript into `dist/`. |
| `npm start` | Start the compiled server from `dist/server.js`. |

## API routes

Protected routes require this request header after login:

```http
Authorization: Bearer <token>
```

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/` | Public | API running status. |
| `POST` | `/api/auth/register` | Public | Register a regular user. |
| `POST` | `/api/auth/login` | Public | Log in and receive a token. |
| `GET` | `/api/categories` | Admin | List categories. |
| `GET` | `/api/categories/:id` | Admin | Get a category. |
| `POST` | `/api/categories` | Admin | Create a category. |
| `PUT` | `/api/categories/:id` | Admin | Rename a category. |
| `DELETE` | `/api/categories/:id` | Admin | Delete a category. |
| `GET` | `/api/tickets` | Admin, agent | List all tickets (admin) or assigned tickets (agent). |
| `GET` | `/api/tickets/:id` | Admin, agent, user | Get a ticket subject to ownership/assignment rules. |
| `POST` | `/api/tickets` | Admin, agent, user | Create a ticket for the authenticated user. |
| `PUT` | `/api/tickets/:id` | Admin, assigned agent | Update a ticket. |
| `DELETE` | `/api/tickets/:id` | Admin | Delete a ticket and its comments/history. |
| `GET` | `/api/comments` | Admin, agent | List comments (admin: all; agent: assigned tickets). |
| `GET` | `/api/comments/:id` | Admin, agent, user | Get a comment if allowed to access its ticket. |
| `POST` | `/api/comments` | Admin, agent, user | Add a comment to an accessible ticket. |
| `PUT` | `/api/comments/:id` | Admin, assigned agent | Update a comment. |
| `DELETE` | `/api/comments/:id` | Admin, assigned agent | Delete a comment. |
| `GET` | `/api/ticket-history` | Admin, agent | List history (admin: all; agent: assigned tickets). |
| `GET` | `/api/ticket-history/:id` | Admin, agent, user | Get one history record subject to ticket access. |
| `GET` | `/api/ticket-history/ticket/:ticketId` | Admin, agent, user | Get history for one accessible ticket. |
| `GET` | `/api/users` | Admin | List users without password hashes. |
| `GET` | `/api/users/:id` | Admin | Get a user without password hash. |
| `POST` | `/api/users` | Admin | Create a user with a selected role. |
| `PUT` | `/api/users/:id` | Admin | Update a user and optionally their password. |
| `DELETE` | `/api/users/:id` | Admin | Delete a user. |

## Roles and access

- **Admin** can manage users and categories, see all tickets/comments/history, update tickets, and moderate comments.
- **Agent** can see and update tickets assigned to them and access the comments/history for those tickets.
- **User** can create tickets and access their own ticket data, comments, and history.

The router checks the role allowed for an endpoint. For ticket-related records, controllers also check whether the authenticated user created the ticket or is assigned to it.

## Request flow

```text
Request → JSON parser → logger → route
        → JWT authentication (protected routes)
        → role check → Zod validation → controller → Mongoose/MongoDB
        → JSON response
```

Validation errors, application errors, and database errors are passed to the shared error handler. Success responses use `{ success, message, data }`; errors use `{ success, message }`.

## Data model

- **User** stores name, unique email, password hash, role, and timestamps.
- **Category** stores a unique case-insensitive name.
- **Ticket** stores title, description, status, priority, category, creator, and optional assigned agent.
- **Comment** stores a ticket reference and message.
- **TicketHistory** stores a ticket reference, action, and old/new values.

Ticket statuses are `to-open`, `on-progress`, and `solved`. Priorities are `low`, `medium`, and `high`. A new ticket starts unassigned. Ticket creation and updates create history entries; deleting a ticket removes its comments and history first.

## Project structure

```text
server.ts                 Startup and database connection
src/app.ts                Express app and route registration
src/config/               MongoDB connection
src/routes/               HTTP endpoints and middleware ordering
src/controllers/          Request handling and business rules
src/models/               Mongoose schemas and models
src/validators/           Zod request schemas
src/middleware/           Authentication, authorization, validation, errors, logging
src/Interfaces/           TypeScript data and Express request types
src/utils/                API errors and response helpers
postman/                  Postman request collection
```

## Notes for contributors

- There is no automated test script currently defined in `package.json`.
- Ticket updates in the current controller do not call `ticket.save()` before returning success. Add persistence and verify the related history behavior before relying on ticket updates.
- The Postman collection may contain requests for older routes or field names. The routers and Zod validators in `src/` define what this version accepts.