import { Router } from "express";
import { prisma } from "../db.js";
import { optionalAuth, requireAuth } from "../middleware/auth.js";
import { categories, createChallengeSchema } from "../validation/challengeSchemas.js";
import { challengeStatus, challengeSummary, isUuid, todayInPoland } from "../lib/challenges.js";

const router = Router();

const FREE_CREATE_LIMIT = 1;
const FREE_JOIN_LIMIT = 3;

const summaryInclude = {
  creator: { select: { id: true, name: true } },
  _count: { select: { participants: true } },
};

router.get("/", async (req, res) => {
  const { category } = req.query;
  const where = categories.includes(category) ? { category } : {};

  const challenges = await prisma.challenge.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: summaryInclude,
  });

  res.json(challenges.map(challengeSummary));
});

router.get("/:id", optionalAuth, async (req, res) => {
  if (!isUuid(req.params.id)) {
    return res.status(404).json({ error: "Nie znaleziono wyzwania" });
  }

  const challenge = await prisma.challenge.findUnique({
    where: { id: req.params.id },
    include: {
      ...summaryInclude,
      participants: {
        orderBy: { joinedAt: "asc" },
        include: { user: { select: { id: true, name: true } } },
      },
    },
  });

  if (!challenge) {
    return res.status(404).json({ error: "Nie znaleziono wyzwania" });
  }

  const userId = req.user?.id;

  res.json({
    ...challengeSummary(challenge),
    participants: challenge.participants.map((p) => ({ id: p.user.id, name: p.user.name, joinedAt: p.joinedAt })),
    isMember: challenge.participants.some((p) => p.userId === userId),
    isCreator: challenge.creatorId === userId,
  });
});

router.post("/", requireAuth, async (req, res) => {
  const result = createChallengeSchema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({ error: result.error.issues[0].message });
  }

  const { title, description, category, durationDays, startDate } = result.data;

  if (startDate < todayInPoland()) {
    return res.status(400).json({ error: "Data startu nie może być w przeszłości" });
  }

  if (req.user.role === "USER") {
    const [createdCount, joinedCount] = await Promise.all([
      prisma.challenge.count({ where: { creatorId: req.user.id } }),
      prisma.participant.count({ where: { userId: req.user.id } }),
    ]);

    if (createdCount >= FREE_CREATE_LIMIT) {
      return res.status(403).json({ error: "Darmowe konto może utworzyć 1 wyzwanie. Przejdź na Premium, aby tworzyć więcej." });
    }
    if (joinedCount >= FREE_JOIN_LIMIT) {
      return res.status(403).json({ error: "Darmowe konto może brać udział w 3 wyzwaniach naraz." });
    }
  }

  const challenge = await prisma.challenge.create({
    data: {
      title,
      description: description || null,
      category,
      durationDays,
      startDate: new Date(`${startDate}T00:00:00.000Z`),
      creatorId: req.user.id,
      participants: { create: { userId: req.user.id } },
    },
    include: summaryInclude,
  });

  res.status(201).json(challengeSummary(challenge));
});

router.post("/:id/join", requireAuth, async (req, res) => {
  if (!isUuid(req.params.id)) {
    return res.status(404).json({ error: "Nie znaleziono wyzwania" });
  }

  const challenge = await prisma.challenge.findUnique({ where: { id: req.params.id } });
  if (!challenge) {
    return res.status(404).json({ error: "Nie znaleziono wyzwania" });
  }

  if (challengeStatus(challenge) === "FINISHED") {
    return res.status(400).json({ error: "To wyzwanie już się zakończyło" });
  }

  const existing = await prisma.participant.findUnique({
    where: { challengeId_userId: { challengeId: challenge.id, userId: req.user.id } },
  });
  if (existing) {
    return res.status(409).json({ error: "Już bierzesz udział w tym wyzwaniu" });
  }

  if (req.user.role === "USER") {
    const joinedCount = await prisma.participant.count({ where: { userId: req.user.id } });
    if (joinedCount >= FREE_JOIN_LIMIT) {
      return res.status(403).json({ error: "Darmowe konto może brać udział w 3 wyzwaniach naraz. Przejdź na Premium, aby dołączać bez limitu." });
    }
  }

  await prisma.participant.create({ data: { challengeId: challenge.id, userId: req.user.id } });
  res.status(201).json({ joined: true });
});

router.delete("/:id/join", requireAuth, async (req, res) => {
  if (!isUuid(req.params.id)) {
    return res.status(404).json({ error: "Nie znaleziono wyzwania" });
  }

  const challenge = await prisma.challenge.findUnique({ where: { id: req.params.id } });
  if (!challenge) {
    return res.status(404).json({ error: "Nie znaleziono wyzwania" });
  }

  if (challenge.creatorId === req.user.id) {
    return res.status(400).json({ error: "Twórca nie może opuścić własnego wyzwania" });
  }

  const deleted = await prisma.participant.deleteMany({
    where: { challengeId: challenge.id, userId: req.user.id },
  });
  if (deleted.count === 0) {
    return res.status(404).json({ error: "Nie bierzesz udziału w tym wyzwaniu" });
  }

  res.json({ joined: false });
});

export default router;