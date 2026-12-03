require("dotenv").config();

const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const connectDB = require("./src/config/db");
const authRoutes = require("./src/routes/auth.routes");
const notesRoutes = require("./src/routes/notes.routes");
const adminRoutes = require("./src/routes/admin.routes");
const { authenticateSocket } = require("./src/socket/socketAuth");
const registerChatHandlers = require("./src/socket/chat");
const events = require("./src/events/appEvents");

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: "*" }
});

app.use(express.json());

app.get("/", (req, res) => {
  res.json({ message: "Secure Connect API is running" });
});

app.use("/api/auth", authRoutes);
app.use("/api/notes", notesRoutes);
app.use("/api/admin", adminRoutes);

app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({
    message: err.message || "Internal server error"
  });
});

events.on("user:registered", ({ userId, email }) => {
  console.log(`[event] user registered: ${email} (${userId})`);
});
events.on("note:created", ({ noteId, userId }) => {
  console.log(`[event] note created: ${noteId} by ${userId}`);
});
events.on("chat:message", ({ username, room }) => {
  console.log(`[event] chat message from ${username} in ${room}`);
});

io.use(authenticateSocket);
io.on("connection", (socket) => {
  console.log(`User connected: ${socket.user.username}`);
  registerChatHandlers(io, socket);
  socket.on("disconnect", () => {
    console.log(`User disconnected: ${socket.user.username}`);
  });
});

const PORT = process.env.PORT || 5000;

connectDB()
  .then(() => {
    server.listen(PORT, () => {
      console.log(`Server listening on http://localhost:${PORT}`);
    });
  })
  .catch((error) => {
    console.error("Could not start server:", error.message);
    process.exit(1);
  });
