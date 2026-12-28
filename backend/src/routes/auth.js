import { Router } from "express";
import bcrypt from "bcryptjs";
import { prisma } from "../db.js";
import { createToken } from "../lib/token.js";
import { publicUser } from "../lib/users.js";
import { requireAuth } from "../middleware/auth.js";
import { registerSchema, loginSchema } from "../validation/authSchemas.js";

const router = Router();

router.post("/register", async (req, res) => {
  const result = registerSchema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({ error: result.error.issues[0].message });
  }

  const { name, email, password } = result.data;

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return res.status(409).json({ error: "Konto z tym adresem e-mail już istnieje" });
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await prisma.user.create({ data: { name, email, passwordHash } });

  res.status(201).json({ token: createToken(user), user: publicUser(user) });
});

router.post("/login", async (req, res) => {
  const result = loginSchema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({ error: result.error.issues[0].message });
  }

  const { email, password } = result.data;
  const user = await prisma.user.findUnique({ where: { email } });

  const passwordOk = user?.passwordHash && (await bcrypt.compare(password, user.passwordHash));
  if (!passwordOk) {
    return res.status(401).json({ error: "Nieprawidłowy e-mail lub hasło" });
  }

  if (user.isBlocked) {
    return res.status(403).json({ error: "Konto zostało zablokowane" });
  }

  res.json({ token: createToken(user), user: publicUser(user) });
});

router.get("/me", requireAuth, (req, res) => {
  res.json({ user: publicUser(req.user) });
});

export default router;