"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const apiUrl = process.env.NEXT_PUBLIC_API_URL;

export default function Home() {
  const [status, setStatus] = useState("Sprawdzanie połączenia...");

  useEffect(() => {
    async function checkHealth() {
      try {
        const response = await fetch(`${apiUrl}/health`);
        const data = await response.json();
        setStatus(data.database === "ok" ? "Backend i baza danych działają" : "Baza danych niedostępna");
      } catch {
        setStatus("Brak połączenia z backendem");
      }
    }

    checkHealth();
  }, []);

  return (
    <main>
      <h1>Tracker wyzwań</h1>
      <p>Twórz wyzwania, dołączaj do innych i codziennie dziel się postępami.</p>
      <Link href="/challenges" className="button">Przeglądaj wyzwania</Link>
      <p className="muted">{status}</p>
    </main>
  );
}