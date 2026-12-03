const events = require("../events/appEvents");

function registerChatHandlers(io, socket) {
  socket.on("join_room", (roomName = "general") => {
    const room = String(roomName).trim().slice(0, 50) || "general";
    socket.join(room);
    socket.emit("joined_room", { room });
    socket.to(room).emit("user_joined", {
      username: socket.user.username,
      room
    });
  });

  socket.on("send_message", (payload = {}) => {
    const room = String(payload.room || "general").trim().slice(0, 50);
    const message = String(payload.message || "").trim();

    if (!message || message.length > 1000) {
      socket.emit("chat_error", { message: "Message must contain 1–1000 characters" });
      return;
    }

    const chatMessage = {
      username: socket.user.username,
      userId: socket.user.userId,
      room,
      message,
      sentAt: new Date().toISOString()
    };

    io.to(room).emit("receive_message", chatMessage);
    events.emit("chat:message", {
      username: socket.user.username,
      room
    });
  });
}

module.exports = registerChatHandlers;
