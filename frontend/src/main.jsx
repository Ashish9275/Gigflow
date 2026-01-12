import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import { io } from "socket.io-client";

// 🔗 Connect to backend socket server
const socket = io("http://localhost:5000", {
  withCredentials: true,
});

// 🔔 Listen for hire notification
socket.on("hired", (data) => {
  alert(data.message);
  console.log("Hired notification:", data);
});

// 🔑 Join user room after login (temporary demo)
const userId = localStorage.getItem("userId");
if (userId) {
  socket.emit("join", userId);
}

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
