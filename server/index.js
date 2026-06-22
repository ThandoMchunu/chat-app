// External libraries
const express = require("express");
const http = require("http");
const cors = require("cors");
const { Server } = require("socket.io");
require("dotenv").config();

const supabase = require("./supabase");

// Create Express app
const app = express();
app.use(cors());
//app.use(express.json());

// Create HTTP server
const server = http.createServer(app);

// Attach Socket.IO
const io = new Server(server, {
  cors: {
    origin: "*",
  },
});

// When someone connects
io.on("connection", (socket) => {
  console.log(`User Connected: ${socket.id}`);

  // Load previous messages
  socket.on("get_messages", async () => {
    const { data, error } = await supabase
      .from("messages")
      .select("*")
      .order("created_at", {ascending: true});

    if (error) {
      console.error(error);
      return;
    }

    socket.emit("load_messages", data);
  });

  // User sends a message
  socket.on("send_message", async (msg) => {
//console.log("Message Received:", messageData); // Log the received message
    // Save to database
    const { error } = await supabase
      .from("messages")
      .insert([
        {
          username: msg.username,
          message: msg.message,
          
        }
      ]);

    if (error) {
      console.error("DB insert error",error);
      return;
    }

    // Send to everyone
    io.emit("receive_message", msg);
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


