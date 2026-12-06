import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import { CartProvider } from "./context/CartContext.jsx";
import { WebsiteSettingsProvider } from "./context/WebsiteSettingsContext.jsx";
import "./styles/variables.css";
import "./styles/global.css";
import "./styles/typography.css";
import "./styles/responsive.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <CartProvider>
        <WebsiteSettingsProvider>
          <App />
        </WebsiteSettingsProvider>
      </CartProvider>
    </BrowserRouter>
  </React.StrictMode>
);
