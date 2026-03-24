import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import App from "./App";
import "./styles/global.css";

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <BrowserRouter>
    <App />
    <Toaster
      position="bottom-right"
      toastOptions={{
        style: {
          background: "#1a2133",
          color: "#e8edf8",
          border: "1px solid rgba(255,255,255,0.08)",
          borderRadius: "10px",
          fontSize: "13px",
          fontFamily: "'DM Sans', sans-serif",
        },
        success: { iconTheme: { primary: "#22d3a5", secondary: "#1a2133" } },
        error:   { iconTheme: { primary: "#f87171", secondary: "#1a2133" } },
      }}
    />
  </BrowserRouter>
);
