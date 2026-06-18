import { useEffect, useState } from "react";
import { socket } from "./socket";

function App() {
  const [message, setMessage] = useState("");
  const [chat, setChat] = useState([]);

  useEffect(() => {
    // Load old messages
    socket.emit("get_messages");

    socket.on("load_messages", (data) => {
      setChat(data);
    });

    // Listen for new messages
    socket.on("receive_message", (data) => {
      setChat((prev) => [...prev, data]);
    });

    return () => {
      socket.off("load_messages");
      socket.off("receive_message");
    };
  }, []);

  const sendMessage = () => {
    if (message.trim() === "") return;

    const data = {
      message,
      time: new Date().toLocaleTimeString(),
    };

    socket.emit("send_message", data);
    setMessage("");
  };

  return (
    <div style={{ padding: 20 }}>
      <h2>Chat App</h2>

      <div
        style={{
          height: 300,
          overflowY: "auto",
          border: "1px solid black",
          padding: 10,
        }}
      >
        {chat.map((msg, i) => (
          <div key={i}>
            <strong>{msg.time}</strong>: {msg.message}
          </div>
        ))}
      </div>

      <input
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        placeholder="Type a message..."
      />

      <button onClick={sendMessage}>Send</button>
    </div>
  );
}

export default App;