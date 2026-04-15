// client/src/socket.js
import { io } from "socket.io-client";

const socket = io("http://10.170.156.212:5000", {
  transports: ["websocket"],
});

export default socket;
