export function todayInPoland() {
  return new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Warsaw" });
}

export function isUuid(value) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
}

export function endDate(challenge) {
  const end = new Date(challenge.startDate);
  end.setUTCDate(end.getUTCDate() + challenge.durationDays - 1);
  return end.toISOString().slice(0, 10);
}

export function challengeStatus(challenge) {
  const today = todayInPoland();
  const start = challenge.startDate.toISOString().slice(0, 10);
  if (today < start) return "UPCOMING";
  if (today > endDate(challenge)) return "FINISHED";
  return "ACTIVE";
}

export function challengeSummary(challenge) {
  return {
    id: challenge.id,
    title: challenge.title,
    description: challenge.description,
    category: challenge.category,
    durationDays: challenge.durationDays,
    startDate: challenge.startDate.toISOString().slice(0, 10),
    endDate: endDate(challenge),
    status: challengeStatus(challenge),
    createdAt: challenge.createdAt,
    creator: challenge.creator,
    participantCount: challenge._count.participants,
  };
}