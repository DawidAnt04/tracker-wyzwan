"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { categoryLabels } from "@/lib/challenges";
import { useAuth } from "@/context/AuthContext";

function today() {
  return new Date().toLocaleDateString("sv-SE");
}

export default function NewChallengePage() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("SPORT");
  const [durationDays, setDurationDays] = useState(30);
  const [startDate, setStartDate] = useState(today());
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!loading && !user) router.push("/login");
  }, [loading, user, router]);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const data = await apiFetch("/challenges", {
        method: "POST",
        body: JSON.stringify({ title, description, category, durationDays, startDate }),
      });
      router.push(`/challenge?id=${data.id}`);
    } catch (err) {
      setError(err.message);
      setSubmitting(false);
    }
  }

  if (loading || !user) return null;

  return (
    <main>
      <h1>Nowe wyzwanie</h1>
      <form onSubmit={handleSubmit} className="form">
        <label>
          Nazwa
          <input value={title} onChange={(e) => setTitle(e.target.value)} required minLength={3} maxLength={80} placeholder="np. 30 dni hiszpańskiego" />
        </label>
        <label>
          Opis (opcjonalnie)
          <textarea value={description} onChange={(e) => setDescription(e.target.value)} maxLength={1000} rows={4} placeholder="np. codziennie 15 minut nauki" />
        </label>
        <label>
          Kategoria
          <select value={category} onChange={(e) => setCategory(e.target.value)}>
            {Object.entries(categoryLabels).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </label>
        <label>
          Liczba dni
          <input type="number" value={durationDays} onChange={(e) => setDurationDays(e.target.value)} required min={1} max={365} />
        </label>
        <label>
          Data startu
          <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} required min={today()} />
        </label>
        {error && <p className="error">{error}</p>}
        <button type="submit" disabled={submitting}>
          {submitting ? "Tworzenie..." : "Utwórz wyzwanie"}
        </button>
      </form>
    </main>
  );
}