import { useState} from "react";
import {supabase} from "../supabase";

function Signup({setPage}) {
    const [email,setEmail] = useState("");
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");

    const signUp = async() => {
        const {data,error} = 
        await supabase.auth.signUp({
            email,
            password,
        });
        if(error){
            alert(error.message);
            return;
        }
       const {error: profileError} = await supabase.from("profiles").insert([
            {
                id: data.user.id,
                username,
                email,
            },
        ]);

        if (profileError){
            console.log(profileError);
            alert(profileError.message);
        }

        alert("Account created!");
        setPage("login");
    };

    return(
        <div style={{padding: 30}}>
            <h1>Sign Up</h1>
            <input 
            placeholder="Email"
            value={email}
            onChange={(e)=> setEmail(e.target.value)}/>

            <br/>
            <br/>

            <input
            placeholder="Username"
            value={username}
            onChange={(e)=> setUsername(e.target.value)}/>

            <br/>
            <br/>

            <input 
            type ="password"
            placeholder="Password"
            value={password}
            onChange={(e)=> setPassword(e.target.value)}/>

            <br/>
            <br/>

            <button onClick={signUp}>Create Account</button>

            <p> 
                Already have an account?
                <button onClick={() => setPage("login")}>Login</button>
            </p>
        </div>
    );
}

export default Signup;