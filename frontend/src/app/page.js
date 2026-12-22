"use client";

import { useEffect, useState } from "react";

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
      <p>{status}</p>
    </main>
  );
}