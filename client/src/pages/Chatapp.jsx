import {useEffect, useRef, useState} from "react";
import {supabase} from "../supabase";
import {socket} from "../socket";

function Chatapp({user}) {
    const [chat, setChat] = useState([]);
    const [message, setMessage] = useState("");
    const[username, setUsername] = useState("");

    const messagesEndRef = useRef(null);

    useEffect(() =>{
        loadProfile();

        socket.emit("get_messages");

        socket.on("load_messages", (messages)=>{
            setChat(messages);
        });

        socket.on("receive_message", (msg)=> {
            setChat((prev) => [...prev,msg]);
        });

        return ()=> {
            socket.off("load_messages");
            socket.off("receive_message");
        };
    }, []);
        
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({
            behavior: "smooth",
        });
    }, [chat]);


    const loadProfile = async () => {
        const {data} = await supabase
        .from("profiles")
        .select("*")
        .eq("id",user.id)
        .single();
        setUsername(data.username);
    };

    const sendMessage =() =>{
        if(!message.trim()) return;

        const data ={
            username,
            message,
            
        };

        socket.emit("send_message", data);

        setMessage("");
    };

    const logout = async() =>{
        await supabase.auth.signOut();
    };

    return (
        <div style ={{maxWidth:700, margin:"20px auto"}}>
            <h2>Welcome {username}</h2>

            <button onClick= {logout}>
                Logout
            </button>

            <div style={{border:"1px solid gray", height:"500px", overflowY:"auto",padding:"10px",marginTop: "10px"}}>
                {chat.map((msg, i)=>(
                    <div key={i}>
                        <strong>{msg.username}</strong>
                        <small>({msg.time})</small>

                        <div>{msg.message}</div>
                        <br/>
                        </div>
                ))}

                <div style={{display: "flex",gap: "10px", marginTop: "10px",}}>
                    <input 
                    style={{flex :1}}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder = "Type message..."
                    onKeyDown={(e) =>{
                        if(e.key ==="Enter"){
                            sendMessage();
                        }
                    }}   />

                    <button onClick ={sendMessage}>Send</button>
                </div>
            </div>
        </div>
    );

}
export default Chatapp;