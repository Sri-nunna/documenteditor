// ============================================================
//  client/src/hooks/useSocket.js
// ============================================================

import { useEffect, useRef } from "react";
import { io } from "socket.io-client";

const SERVER = process.env.REACT_APP_SERVER_URL || "http://localhost:5000";

export function useSocket(token) {
  const socketRef = useRef(null);

  useEffect(() => {
    if (!token) return;

    socketRef.current = io(SERVER, {
      auth: { token },
      transports: ["websocket"],
    });

    socketRef.current.on("connect", () => {
      console.log("🔌 Socket connected:", socketRef.current.id);
    });
    socketRef.current.on("connect_error", (err) => {
      console.error("Socket error:", err.message);
    });

    return () => {
      socketRef.current?.disconnect();
    };
  }, [token]);

  return socketRef.current;
}
