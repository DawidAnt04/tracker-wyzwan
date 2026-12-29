import { Router } from "express";
import bcrypt from "bcryptjs";
import { OAuth2Client } from "google-auth-library";
import { prisma } from "../db.js";
import { createToken } from "../lib/token.js";
import { publicUser } from "../lib/users.js";
import { requireAuth } from "../middleware/auth.js";
import { registerSchema, loginSchema, googleSchema } from "../validation/authSchemas.js";

const router = Router();
const googleClient = new OAuth2Client();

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

router.post("/google", async (req, res) => {
  const result = googleSchema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({ error: result.error.issues[0].message });
  }

  let payload;
  try {
    const ticket = await googleClient.verifyIdToken({
      idToken: result.data.credential,
      audience: process.env.GOOGLE_CLIENT_ID,
    });
    payload = ticket.getPayload();
  } catch {
    return res.status(401).json({ error: "Nie udało się zweryfikować konta Google" });
  }

  if (!payload?.email || !payload.email_verified) {
    return res.status(401).json({ error: "Konto Google nie ma potwierdzonego adresu e-mail" });
  }

  const email = payload.email.toLowerCase();
  let user = await prisma.user.findFirst({
    where: { OR: [{ googleId: payload.sub }, { email }] },
  });

  if (!user) {
    const name = (payload.name || email.split("@")[0]).slice(0, 50);
    user = await prisma.user.create({ data: { email, name, googleId: payload.sub } });
  } else if (!user.googleId) {
    user = await prisma.user.update({ where: { id: user.id }, data: { googleId: payload.sub } });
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