const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const path = require("path");

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
  },
});

app.use(express.static(path.join(__dirname, "public")));

// Store connected clients
const clients = new Map();

io.on("connection", (socket) => {
  console.log("Client connected:", socket.id);
  clients.set(socket.id, socket);

  socket.on("signal", (data) => {
    console.log("Signal from", socket.id, "to", data.to, ":", data.data.type);
    // Check if target socket exists
    if (io.sockets.sockets.has(data.to)) {
      io.to(data.to).emit("signal", { from: socket.id, data: data.data });
    } else {
      console.log("Target socket not found:", data.to);
    }
  });

  socket.on("join", () => {
    // Send back list of other clients
    const otherClients = Array.from(clients.keys()).filter(
      (id) => id !== socket.id
    );
    socket.emit("peers", otherClients);
    console.log("Peer list sent to", socket.id, ":", otherClients);

    // Notify other clients about this new client
    socket.broadcast.emit("peers", [socket.id]);
  });

  socket.on("disconnect", () => {
    console.log("Client disconnected:", socket.id);
    clients.delete(socket.id);

    // Notify remaining clients
    const remainingClients = Array.from(clients.keys());
    clients.forEach((clientSocket) => {
      clientSocket.emit(
        "peers",
        remainingClients.filter((id) => id !== clientSocket.id)
      );
    });
  });
});

const PORT = process.env.PORT || 3000;
const HOST = "0.0.0.0"; // Listen on all network interfaces

server.listen(PORT, HOST, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(`Server accessible on network as well`);

  // Get local IP addresses
  const os = require("os");
  const networkInterfaces = os.networkInterfaces();

  console.log("Possible IP addresses for network access:");
  Object.keys(networkInterfaces).forEach((interfaceName) => {
    networkInterfaces[interfaceName].forEach((interface) => {
      if (!interface.internal && interface.family === "IPv4") {
        console.log(`  http://${interface.address}:${PORT}`);
      }
    });
  });
});
