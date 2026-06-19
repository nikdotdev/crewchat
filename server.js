const express = require("express");
const http = require("http");
const socketIO = require("socket.io");
const path = require("path");

const app = express();
const server = http.createServer(app);
const io = socketIO(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
  },
});

app.use(express.static(path.join(__dirname, "public")));

const activeUsers = new Map(); 
const typingUsers = new Set();


app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});


io.on("connection", (socket) => {
  console.log(`[NEW CONNECTION] User connected: ${socket.id}`);

  socket.on("user-join", (username) => {

    const cleanUsername = username.trim().substring(0, 20);
    if (!cleanUsername) {
      socket.emit("error", "Username cannot be empty");
      return;
    }

    activeUsers.set(socket.id, {
      username: cleanUsername,
      socketId: socket.id,
      joinedAt: new Date().toLocaleTimeString(),
    });

    socket.join("chat-room");

    console.log(`[USER JOINED] ${cleanUsername} (${socket.id})`);

    io.emit("user-joined", {
      username: cleanUsername,
      totalUsers: activeUsers.size,
      timestamp: new Date().toLocaleTimeString(),
    });

    broadcastUserList();
  });

  socket.on("send-message", (messageData) => {
    const user = activeUsers.get(socket.id);
    if (!user) {
      socket.emit("error", "User not found");
      return;
    }

    const message = messageData.text.trim();
    if (!message) {
      return; 
    }

    const cleanMessage = message.substring(0, 500);

    const msgObject = {
      username: user.username,
      message: cleanMessage,
      timestamp: new Date().toLocaleTimeString(),
      userSocketId: socket.id,
    };

    console.log(`[MESSAGE] ${user.username}: ${cleanMessage}`);

    io.emit("receive-message", msgObject);
    typingUsers.delete(socket.id);
  });

  socket.on("typing", (isTyping) => {
    const user = activeUsers.get(socket.id);
    if (!user) return;

    if (isTyping) {
      typingUsers.add(socket.id);
    } else {
      typingUsers.delete(socket.id);
    }

    const typingUsernames = Array.from(typingUsers)
      .filter((id) => id !== socket.id)
      .map((id) => activeUsers.get(id)?.username)
      .filter(Boolean);

    socket.broadcast.emit("user-typing", {
      usernames: typingUsernames,
      count: typingUsernames.length,
    });
  });

  socket.on("disconnect", () => {
    const user = activeUsers.get(socket.id);

    if (user) {
      activeUsers.delete(socket.id);
      typingUsers.delete(socket.id);

      console.log(`[USER LEFT] ${user.username} (${socket.id})`);

      io.emit("user-left", {
        username: user.username,
        totalUsers: activeUsers.size,
        timestamp: new Date().toLocaleTimeString(),
      });

      broadcastUserList();
    }
  });

  socket.on("request-user-list", () => {
    const userList = Array.from(activeUsers.values()).map((user) => ({
      username: user.username,
      socketId: user.socketId,
    }));

    socket.emit("update-user-list", userList);
  });
});

function broadcastUserList() {
  const userList = Array.from(activeUsers.values()).map((user) => ({
    username: user.username,
    socketId: user.socketId,
  }));

  io.emit("update-user-list", userList);
}

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`
Chat Application Server Running
URL: http://localhost:${PORT}
`);
});

process.on("SIGTERM", () => {
  console.log("[SERVER] SIGTERM signal received: closing HTTP server");
  server.close(() => {
    console.log("[SERVER] HTTP server closed");
  });
});
