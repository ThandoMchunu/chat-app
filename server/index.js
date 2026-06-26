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
io.on("connection", (socket)=>{
  console.log(`Connected: ${socket.id}`);

  //load channels
  socket.on("get_channels", async (serverId) =>{
    const {data, error} = await supabase
    .from("channels")
    .select("*")
    .eq("server_id", serverId)
    .order("name");

    if(error){
      console.error(error);
      return;
    }

    socket.emit("load_channels",data);
  });

  socket.on("leave_channel", (channelId) =>{
    socket.leave(channelId);
  });

  //load messages
  socket.on("get_messages", async (channelId)=> {
    const{data, error} = await supabase
    .from("messages")
    .select("*")
    .eq("channel_id", channelId)
    .order("created_at", {ascending: true});

    if(error){
      console.error(error);
      return;
    }

    socket.emit("load_messages", data);
  });

  //typing indicaton
  socket.on("typing", ({channelId,username}) => {
    socket.to(channelId).emit("user_typing",{username});
  });

  //join channel room
  socket.on("join_channel", (channelId) => {
    socket.join(channelId);
    console.log(`${socket.id} joined ${channelId}`);
  });

  //Send message
  socket.on("send_message", async (messageData) => {

    console.log("Received:", messageData);
    const {error} =await supabase
    .from("messages")
    .insert([
      {
        channel_id: messageData.channel_id,
        user_id: messageData.user_id,
        username: messageData.username,
        content: messageData.content,
      },
    ]);

    if(error){
      console.error(error);
      return;
    }

    console.log("Saved successfully");

    io.to(messageData.channel_id).emit(
      "receive_message",
      {
        ...messageData,
        created_at: new Date().toISOString(),
      }
    );
  });

  socket.on("disconnect", ()=>{
    console.log(`Disconnected: ${socket.id}`);
  });
});
  server.listen(5000, ()=>{
    console.log("Server running on port 5000");
  });
