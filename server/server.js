// server/server.js
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");

const app = express();
app.use(cors());

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",  // allow any origin
    methods: ["GET", "POST"],
  },
});

const rooms = {};
const sentences = [
  "The quick brown fox jumps over the lazy dog",
  "Typing is fun when you race your friends",
  "JavaScript powers interactive web apps"
];

function getRandomSentence() {
  return sentences[Math.floor(Math.random() * sentences.length)];
}

io.on("connection", (socket) => {
  console.log(`🟢 Connected: ${socket.id}`);

  socket.on("create-room", () => {
    const roomId = Math.random().toString(36).substring(2, 8);
    rooms[roomId] = { users: [socket.id], finished: [] };
    socket.join(roomId);
    socket.emit("room-created", roomId);
  });

  socket.on("join-room", (roomId) => {
    const room = rooms[roomId];
    if (!room) return socket.emit("error-message", "Room not found.");

    room.users.push(socket.id);
    socket.join(roomId);
    socket.emit("room-joined", roomId);
    io.to(roomId).emit("player-joined", room.users);

    if (room.users.length === 2) {
      const sentence = getRandomSentence();
      room.sentence = sentence;

      let countdown = 3;
      const interval = setInterval(() => {
        io.to(roomId).emit("countdown", countdown);
        countdown--;
        if (countdown < 0) {
          clearInterval(interval);
          io.to(roomId).emit("start-game", { sentence });
        }
      }, 1000);
    }
  });

  socket.on("typing-progress", ({ roomId, userId, progress }) => {
    socket.to(roomId).emit("opponent-progress", { userId, progress });
  });

 socket.on("typing-complete", ({ roomId, userId }) => {
  const room = rooms[roomId];
  if (!room || room.finished.includes(userId)) return;

  room.finished.push(userId);

  if (room.finished.length === 1) {
    io.to(roomId).emit("game-over", { winner: userId });
  }
});

  socket.on("disconnect", () => {
    console.log('🔴 Disconnected: ${socket.id}');
    for (const roomId in rooms) {
      rooms[roomId].users = rooms[roomId].users.filter((id) => id !== socket.id);
    }
  });
});

const os = require("os");
const interfaces = os.networkInterfaces();
let localIp = "localhost";
for (let iface in interfaces) {
  for (let alias of interfaces[iface]) {
    if (alias.family === "IPv4" && !alias.internal) {
      localIp = alias.address;
    }
  }
}
server.listen(5000, localIp, () => {
  console.log(`🚀 Server running on http://${localIp}:5000`);
});
