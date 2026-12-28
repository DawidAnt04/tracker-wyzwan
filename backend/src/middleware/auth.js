import { prisma } from "../db.js";
import { verifyToken } from "../lib/token.js";

export async function requireAuth(req, res, next) {
  const header = req.headers.authorization || "";
  const [type, token] = header.split(" ");

  if (type !== "Bearer" || !token) {
    return res.status(401).json({ error: "Wymagane logowanie" });
  }

  let payload;
  try {
    payload = verifyToken(token);
  } catch {
    return res.status(401).json({ error: "Nieprawidłowy lub wygasły token" });
  }

  const user = await prisma.user.findUnique({ where: { id: payload.sub } });
  if (!user || user.isBlocked) {
    return res.status(401).json({ error: "Konto nie istnieje lub jest zablokowane" });
  }

  req.user = user;
  next();
}

export function requireRole(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: "Brak uprawnień" });
    }
    next();
  };
}