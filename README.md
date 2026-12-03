# Secure Connect and Communication Platform

Lab 4 – Web Dev III (Unit 4)

This is the backend implementation of the assignment requirements: signup/login, password hashing, JWT authentication, protected routes, role-based access control, Notes CRUD, real-time chat with Socket.IO, EventEmitter events, and environment variables.

## Requirements

- Node.js (18 or newer)
- MongoDB running locally, or a MongoDB connection string

## Setup

1. Open this folder in VS Code.
2. Install dependencies:

   ```bash
   npm install
   ```

3. Copy `.env.example` to `.env`.
4. Set `MONGODB_URI`, `JWT_SECRET`, and (optionally) `ADMIN_EMAILS` in `.env`.
5. Start MongoDB.
6. Start the server:

   ```bash
   npm run dev
   ```

The API runs at `http://localhost:5000`.

## API routes

All request bodies should be JSON.

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/api/auth/signup` | Public | Register a user |
| POST | `/api/auth/login` | Public | Log in |
| GET | `/api/notes` | JWT | Get the logged-in user's notes |
| POST | `/api/notes` | JWT | Create a note |
| GET | `/api/notes/:id` | JWT | Get one owned note |
| PUT | `/api/notes/:id` | JWT | Update an owned note |
| DELETE | `/api/notes/:id` | JWT | Delete an owned note |
| GET | `/api/admin/users` | Admin JWT | List users (without password hashes) |

For protected routes, send this header:

```text
Authorization: Bearer YOUR_JWT_TOKEN
```

### Signup example

`POST /api/auth/signup`

```json
{
  "username": "Victor",
  "email": "victor@example.com",
  "password": "123456"
}
```

### Login example

`POST /api/auth/login`

```json
{
  "email": "victor@example.com",
  "password": "123456"
}
```

### Create note example

`POST /api/notes`

```json
{
  "title": "My First Note",
  "content": "This is my first note."
}
```

## Role-based access

Users receive the `user` role by default. Add an email to `ADMIN_EMAILS` before that account signs up to give it the `admin` role. The admin-only route is `GET /api/admin/users`.

## Real-time chat (Socket.IO)

Connect a Socket.IO client to `http://localhost:5000` and provide the JWT in the handshake auth object:

```javascript
const socket = io("http://localhost:5000", {
  auth: { token: "YOUR_JWT_TOKEN" }
});
```

Client events:

- Emit `join_room` with a room name (for example, `"general"`).
- Emit `send_message` with `{ "room": "general", "message": "Hello everyone" }`.
- Listen for `joined_room`, `user_joined`, `receive_message`, and `chat_error`.

The server verifies the JWT before allowing a socket connection.

## Event-driven features

The application uses Node.js `EventEmitter` for `user:registered`, `note:created`, and `chat:message` events. These events are logged in the server console.

## Notes

- Each user can access, update, and delete only their own notes.
- Passwords are stored as bcrypt hashes, never as plain text.
- Do not share your `.env` file or JWT secret.
