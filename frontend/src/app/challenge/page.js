"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { categoryLabels, formatDate, statusLabels } from "@/lib/challenges";
import { useAuth } from "@/context/AuthContext";

function ChallengeDetails() {
  const searchParams = useSearchParams();
  const id = searchParams.get("id");
  const { user } = useAuth();
  const [challenge, setChallenge] = useState(null);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [busy, setBusy] = useState(false);

  const loadChallenge = useCallback(async () => {
    try {
      setChallenge(await apiFetch(`/challenges/${id}`));
    } catch (err) {
      setError(err.message);
    }
  }, [id]);

  useEffect(() => {
    if (id) loadChallenge();
  }, [id, user, loadChallenge]);

  async function toggleMembership(join) {
    setBusy(true);
    setActionError("");
    try {
      await apiFetch(`/challenges/${id}/join`, { method: join ? "POST" : "DELETE" });
      await loadChallenge();
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusy(false);
    }
  }

  if (!id) {
    return <main><p className="error">Nie znaleziono wyzwania.</p></main>;
  }

  if (error) {
    return (
      <main>
        <p className="error">{error}</p>
        <Link href="/challenges">Wróć do listy wyzwań</Link>
      </main>
    );
  }

  if (!challenge) {
    return <main><p>Ładowanie...</p></main>;
  }

  return (
    <main>
      <Link href="/challenges">← Wszystkie wyzwania</Link>
      <div className="card-meta">
        <span className="badge">{categoryLabels[challenge.category]}</span>
        <span className={`status status-${challenge.status.toLowerCase()}`}>{statusLabels[challenge.status]}</span>
      </div>
      <h1>{challenge.title}</h1>
      {challenge.description && <p className="description">{challenge.description}</p>}
      <p className="muted">
        Czas trwania: {challenge.durationDays} dni ({formatDate(challenge.startDate)} – {formatDate(challenge.endDate)})
        <br />
        Twórca: {challenge.creator.name}
      </p>

      {!user && (
        <p>
          <Link href="/login">Zaloguj się</Link>, aby dołączyć do wyzwania.
        </p>
      )}
      {user && challenge.isCreator && <p className="muted">Jesteś twórcą tego wyzwania.</p>}
      {user && !challenge.isCreator && challenge.isMember && (
        <button onClick={() => toggleMembership(false)} disabled={busy} className="button-secondary">
          Opuść wyzwanie
        </button>
      )}
      {user && !challenge.isMember && challenge.status !== "FINISHED" && (
        <button onClick={() => toggleMembership(true)} disabled={busy}>
          Dołącz do wyzwania
        </button>
      )}
      {actionError && <p className="error">{actionError}</p>}

      <h2>Uczestnicy ({challenge.participantCount})</h2>
      <ul className="participants">
        {challenge.participants.map((participant) => (
          <li key={participant.id}>{participant.name}</li>
        ))}
      </ul>
    </main>
  );
}

export default function ChallengePage() {
  return (
    <Suspense fallback={<main><p>Ładowanie...</p></main>}>
      <ChallengeDetails />
    </Suspense>
  );
}