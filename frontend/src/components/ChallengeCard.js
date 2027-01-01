import Link from "next/link";
import { categoryLabels, formatDate, statusLabels } from "@/lib/challenges";

export default function ChallengeCard({ challenge }) {
  return (
    <Link href={`/challenge?id=${challenge.id}`} className="card">
      <div className="card-meta">
        <span className="badge">{categoryLabels[challenge.category]}</span>
        <span className={`status status-${challenge.status.toLowerCase()}`}>{statusLabels[challenge.status]}</span>
      </div>
      <h2>{challenge.title}</h2>
      <p className="muted">
        {challenge.durationDays} dni · start {formatDate(challenge.startDate)} · uczestników: {challenge.participantCount}
      </p>
    </Link>
  );
}