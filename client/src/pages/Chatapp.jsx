import {useEffect, useRef, useState} from "react";
import {supabase} from "../supabase";
import {socket} from "../socket";

function Chatapp({user}) {
    const [channels, setChannels] = useState([]);
    const [channelId, setChannelId] = useState(null);
    const [chat, setChat] = useState([]);
    const [message, setMessage] = useState("");
    const[username, setUsername] = useState("");
    const [newMessages,setNewMessages] = useState(false);
    const [typingUser, setTypingUser]= useState(null);

    const serverId ="13b863e9-672e-4cee-910e-215364f47230";
    const messagesEndRef = useRef(null);

    useEffect(() =>{
        const handleTyping = ({username}) => {
            setTypingUser(username);
            setTimeout(() => setTypingUser(null), 1500);
        };

        socket.on("user_typing",handleTyping);

        return () => socket.off("user_typing", handleTyping);
    }, []);


    useEffect(() => {
        const loadProfile = async () =>{
            const {data} = await supabase
            .from("profiles")
            .select("*")
            .eq("id", user.id)
            .single();

            if(data) setUsername(data.username);
        };

        loadProfile();
    }, [user.id]);

    //logout logic 
    const logout = async() =>{
        await supabase.auth.signOut();
    };
    //load channels
    useEffect(() =>{
        socket.emit("get_channels", serverId);

        socket.on("load_channels", (data) =>{
            setChannels(data);
            if(data.length > 0 && !channelId){
                setChannelId(prev => prev ?? data[0].id);
            }
        });

        return () => socket.off("load_channels");
    }, []);

    //join, load messages and listen
    useEffect(() => {
        if(!channelId) return;

        socket.emit("join_channel", channelId);

        

        socket.emit("get_messages", channelId);

        const handleLoad = (msgs) => setChat(msgs);
        const handleMessage = (msg) => {
            const atBottom = isNearBottom();
            setChat((prev) => [...prev,msg]);

            if(!atBottom){
                setNewMessages(true);
            }
        }
        socket.on("load_messages",handleLoad);
        socket.on("receive_message", handleMessage);

        return () => {
             socket.emit("leave_channel", channelId);
            socket.off("load_messages", handleLoad);
            socket.off("receive_message", handleMessage);
        };
    }, [channelId]);

    const isNearBottom = () => {
        const container = messagesEndRef.current?.parentElement;

        if(!container) return true;

        return (
            container.scrollHeight -
            container.scrollTop -
            container.clientHeight <80
        );
    };

    //scroll
    useEffect(()=> {
        const container = messagesEndRef.current?.parentElement;
        if(!container) return;

        if(isNearBottom()){
        messagesEndRef.current?.scrollIntoView({
            behavior: "smooth",
        });}
    }, [chat]);

    //Send Message
    const sendMessage= () =>{
        if(!message.trim()) return;

        socket.emit("send_message", {
            channel_id: channelId,
            user_id:user.id,
            username,
            content: message,
        });

        setMessage("");
    };

    return(
        <div style={{display:"flex", height:"100vh"}}>

            {/*SideBar*/}
            <div style ={{width:200, borderRight:"1px solid #ccc", padding:10}}>
                <h3>Channels</h3>

                {channels.map((ch) =>(
                    <div 
                    key={ch.id}
                    onClick = {() => setChannelId(ch.id)}
                    style = {{padding:8, cursor:"pointer", background:ch.id === channelId ? "#ddd" : "transparent",}}>
                # {ch.name}        
                
            </div>
                ))}
        </div>
    
    {/*Chat area */}
    <div style= {{flex:1,padding:10}}>
        <h2>Welcome {username}</h2>

        <button onClick= {logout}>
            Logout
        </button>



        <div style={{height:"80vh", overflowY:"auto"}}>
            {chat.map((msg,i)=> {
               const prev = chat[i-1];
               const isSameUser = prev && prev.username === msg.username;

               return(
                <div key={i} style ={{marginTop: isSameUser ? 2: 10 }}>
                    {!isSameUser && (
                        <strong>{msg.username}</strong>
                    )}

                    <small style={{marginLeft: 8, color: "gray"}}>
                        {new Date(msg.created_at).toLocaleTimeString([],{
                            hour: "2-digit",
                            minute: "2-digit",
                        })}
                    </small>

                    <div>{msg.content}</div>
                    </div>
               );
        })}
            
            <div ref={messagesEndRef} />
        </div>

        {newMessages &&(
            <div style ={{textAlign:"center", marginBottom:10}}>
                <button onClick={() => {
                    messagesEndRef.current?.scrollIntoView({behavior:"smooth"});
                    setNewMessages(false);
                }}>New messages ↓ </button>
                </div>
        )}

            {/*Input */}

            <div style={{display:"flex", gap:10}}>
                {typingUser && (
                    <div style ={{fontSize:12,opacity:0.7}}>
                        {typingUser} is typing...
                        </div>
                )}
                <input 
                value = {message}
                onChange = {(e) => {setMessage(e.target.value);
                    socket.emit("typing", {channelId,username,});

                }}
                onKeyDown={(e) => e.key === "Enter" && sendMessage()}
                style ={{flex:1}} />

                <button onClick = {sendMessage}>Send</button>
            </div>
        </div>
    </div>
    );
    }

    export default Chatapp;