"use client";

import Script from "next/script";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";

const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

export default function GoogleButton() {
  const router = useRouter();
  const { login } = useAuth();
  const buttonRef = useRef(null);
  const [scriptReady, setScriptReady] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!scriptReady || !window.google || !buttonRef.current) return;

    window.google.accounts.id.initialize({
      client_id: clientId,
      callback: async (response) => {
        setError("");
        try {
          const data = await apiFetch("/auth/google", {
            method: "POST",
            body: JSON.stringify({ credential: response.credential }),
          });
          login(data.token, data.user);
          router.push("/");
        } catch (err) {
          setError(err.message);
        }
      },
    });

    window.google.accounts.id.renderButton(buttonRef.current, {
      theme: "outline",
      size: "large",
      text: "continue_with",
      locale: "pl",
    });
  }, [scriptReady, login, router]);

  return (
    <div className="google-login">
      <Script src="https://accounts.google.com/gsi/client" strategy="afterInteractive" onReady={() => setScriptReady(true)} />
      <div ref={buttonRef} />
      {error && <p className="error">{error}</p>}
    </div>
  );
}