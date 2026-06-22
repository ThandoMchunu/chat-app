import { useEffect, useState} from "react";
import {supabase} from "./supabase";

import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Chat from "./pages/Chatapp";

function App(){
  const [user, setUser] = useState(null);
  const [page, setPage] = useState("login");

  useEffect(() => {
    checkUser();
    const {
      data: {subscription},
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return() => subscription.unsubscribe();
  }, []);

  const checkUser = async() => {
    const {
      data: { user },
    } =await supabase.auth.getUser();

    setUser(user);
  };

  if(user){
    return <Chat user = {user}/>
  }

  return page === "signup" ? (
    <Signup setPage={setPage} />
  ) : (
    <Login setPage={setPage} />
  );
    }

  export default App;