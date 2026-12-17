import React, { lazy, Suspense } from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./index.css";

// /status = halaman diagnostik koneksi (dimuat malas agar tidak memengaruhi aplikasi utama)
const Status = lazy(() => import("./pages/Status"));
const isStatus = window.location.pathname.replace(/\/+$/, "") === "/status";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    {isStatus ? (
      <Suspense fallback={null}>
        <Status />
      </Suspense>
    ) : (
      <App />
    )}
  </React.StrictMode>,
);
