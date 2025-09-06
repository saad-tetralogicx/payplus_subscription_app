import "vite/modulepreload-polyfill";
import React from "react";
import ReactDOM from "react-dom/client";
import "./theme.css";
import App from "../components/App";

const renderApp = (Component, elementId) => {
  const rootElement = document.getElementById(elementId);
  if (rootElement) {
    ReactDOM.createRoot(rootElement).render(
      <React.StrictMode>
        <Component />
      </React.StrictMode>
    );
  }
};

renderApp(App, "aliocCustomerPortal");
