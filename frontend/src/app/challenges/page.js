"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { categoryLabels } from "@/lib/challenges";
import { useAuth } from "@/context/AuthContext";
import ChallengeCard from "@/components/ChallengeCard";

export default function ChallengesPage() {
  const { user } = useAuth();
  const [category, setCategory] = useState("");
  const [challenges, setChallenges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadChallenges() {
      setLoading(true);
      setError("");
      try {
        const query = category ? `?category=${category}` : "";
        setChallenges(await apiFetch(`/challenges${query}`));
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadChallenges();
  }, [category]);

  return (
    <main>
      <div className="page-header">
        <h1>Wyzwania</h1>
        {user && <Link href="/challenges/new" className="button">Nowe wyzwanie</Link>}
      </div>

      <select value={category} onChange={(e) => setCategory(e.target.value)} className="filter">
        <option value="">Wszystkie kategorie</option>
        {Object.entries(categoryLabels).map(([value, label]) => (
          <option key={value} value={value}>{label}</option>
        ))}
      </select>

      {loading && <p>Ładowanie...</p>}
      {error && <p className="error">{error}</p>}
      {!loading && !error && challenges.length === 0 && <p>Brak wyzwań w tej kategorii.</p>}

      <div className="card-list">
        {challenges.map((challenge) => (
          <ChallengeCard key={challenge.id} challenge={challenge} />
        ))}
      </div>
    </main>
  );
}