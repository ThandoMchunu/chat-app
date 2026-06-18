import {io} from "socket.io-client"; //importing the socket.io-client library

export const socket = io("http://localhost:5000"); //connects to the server at the specified URL

//Bridge to the backend