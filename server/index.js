//external libraries 
const express = require("express"); //express creates a web server
const http = require("http"); 
const cors = require("cors");// Cross-Origin Resouce Sharing
const {Server} = require("socket.io"); //Socket.IO gives us real time communication

const app = express();// creates app 
app.use(cors());

const server = http.createServer(app); //creates a server using the http module and the express app

const io = new Server(server, { //Socket.IO attaches itself to server
    cors: {
        origin:"*", //anyone can connect
        methods:["GET","POST"]
    }   
})

//when someone connects
io.on("connection",(socket)=>{ //listening for a connection
    console.log(`User Connected: ${socket.id}`);
    //listen for messages
    socket.on("send_message",(data)=>{
        //broadcast to everyone
        io.emit("receive_message",data); //everyone recieves the message
    }); //when a user opens the app it creates a different socket for each user

    //disconnect event
    socket.on("disconect", ()=>{
        console.log("User Disconnected", socket.id); //user closes browser or leaves app or loses internet
    });
});
    //start server
   server.listen(5000, () => {
  console.log("Server running on http://localhost:5000");
});


