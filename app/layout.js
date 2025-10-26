"use client";

import Head from "./head"; // Your custom Head component
import Intercom from "@intercom/messenger-js-sdk";
import { useEffect } from "react";
import { ToastProvider } from "./Components/Toast/ToastProvider";

// Keeping global CSS imports here
// import "bootstrap/dist/css/bootstrap.css";
import "bootstrap/dist/css/bootstrap.min.css";
import "../styles/globals.css";
import { getCustomerEmail, getCustomerUsername, getTradovateId } from "@/utils/auth";

export default function RootLayout({ children }) {
  const MAINTENANCE_MODE = true; // toggle ON/OFF

  if (MAINTENANCE_MODE) {
    return (
      <html lang="en">
        <body
          style={{
            margin: 0,
            padding: 0,
            height: "100vh",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "linear-gradient(135deg, #0f172a, #1e293b, #0f172a)",
            fontFamily: "system-ui, sans-serif",
            color: "#f1f5f9",
            textAlign: "center",
          }}
        >
          <div style={{ maxWidth: "600px", padding: "20px" }}>
            <h1 style={{ fontSize: "2.5rem", marginBottom: "1rem", color: "#38bdf8" }}>
              🚧 <img src="/assets/img/FFF-logo.png" style={{ width: "95%" }} alt="Funded Futures Family logo" />
            </h1>
            <p style={{ fontSize: "1.25rem", lineHeight: "1.6", marginBottom: "2rem" }}>
              Our website will be undergoing scheduled maintenance <br />
              from <b>October 3rd at 3:00 PM PST</b> to <b>October 4th at 3:00 PM PST</b>.
              <br />
              During this time, the site will be unavailable.
              <br />
              We appreciate your patience and understanding 🙏
            </p>
            <div
              style={{
                margin: "0 auto",
                border: "2px solid #38bdf8",
                borderRadius: "12px",
                padding: "10px 20px",
                display: "inline-block",
                fontSize: "1rem",
                color: "#38bdf8",
              }}
            >
              Thank you for being part of Funded Futures Family 💙
            </div>
          </div>
        </body>
      </html>
    );
  }

  const runIntercom = async () => {
    const INTERCOM_APP_ID = "k3js51jr";

    Intercom({
      app_id: INTERCOM_APP_ID,
      user_id: getTradovateId(), // IMPORTANT: Replace "user.id" with the variable you use to capture the user's ID
      name: getCustomerUsername(), // IMPORTANT: Replace "user.name" with the variable you use to capture the user's name
      email: getCustomerEmail(), // IMPORTANT: Replace "user.email" with the variable you use to capture the user's email
      // created_at: '1704067200', // IMPORTANT: Replace "user.createdAt" with the variable you use to capture the user's sign-up date in a Unix timestamp (in seconds) e.g. 1704067200
    });
  };

  useEffect(() => {
    runIntercom();
  }, []);

  useEffect(() => {
    require("bootstrap/dist/js/bootstrap.bundle.min");
  }, []);

  return (
    <html>
      <Head /> {/* Use custom Head component */}
      <body className="container-fluid">
        {/* Google Tag Manager (noscript) */}
        <noscript>
          <iframe
            src="https://www.googletagmanager.com/ns.html?id=GTM-M4PSRKKR"
            height="0"
            width="0"
            style={{ display: "none", visibility: "hidden" }}
          ></iframe>
        </noscript>
        {/* End Google Tag Manager (noscript) */}
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
