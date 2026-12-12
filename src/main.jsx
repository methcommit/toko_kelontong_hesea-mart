import React from "react";
import { createRoot } from "react-dom/client";
import "./styles/variables.css";
import "./styles/customer.css";
import "./styles/admin.css";
import "./styles/uiFeedback.css";
import "./styles/extraPages.css";
import App from "./App";

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
