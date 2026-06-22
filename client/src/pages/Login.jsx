import {useState} from "react";
import {supabase} from "../supabase";

function Login({setPage}) {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const login = async() =>{
        const {error}=
        await supabase.auth.signInWithPassword({
            email,
            password,
        });
        
        if(error) {
            alert(error.message);
        }
    };

    return (
        <div style={{padding: 30}}>
            <h1>Login</h1>

            <input
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}/>

            <br/>
            <br/>

            <input 
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e)=> setPassword(e.target.value)}/>

            <br/>
            <br/>

            <button onClick ={login}>Login</button>

            <p>
                Don't have an account?
                <button onClick={()=> setPage("signup")}>Sign Up</button>
            </p>
        </div>

    );

}
export default Login;