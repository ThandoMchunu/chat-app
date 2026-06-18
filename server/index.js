// External libraries
const express = require("express");
const http = require("http");
const cors = require("cors");
const { Server } = require("socket.io");
const supabase = require("./supabase");

// Create Express app
const app = express();
app.use(cors());

// Create HTTP server
const server = http.createServer(app);

// Attach Socket.IO
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

// When someone connects
io.on("connection", (socket) => {
  console.log(`User Connected: ${socket.id}`);

  // Load previous messages
  socket.on("get_messages", async () => {
    const { data, error } = await supabase
      .from("messages")
      .select("*");

    if (error) {
      console.error(error);
      return;
    }

    socket.emit("load_messages", data);
  });

  // User sends a message
  socket.on("send_message", async (data) => {
console.log("Message Received:", data); // Log the received message
    // Save to database
    const { error } = await supabase
      .from("messages")
      .insert([
        {
          message: data.message,
          time: data.time
        }
      ]);

    if (error) {
      console.error(error);
      return;
    }

    // Send to everyone
    io.emit("receive_message", data);
  });

  // Disconnect
  socket.on("disconnect", () => {
    console.log(`User Disconnected: ${socket.id}`);
  });
});

// Start server
server.listen(5000, () => {
  console.log("Server running on http://localhost:5000");
});


