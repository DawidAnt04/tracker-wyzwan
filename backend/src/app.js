import express from "express";
import cors from "cors";
import helmet from "helmet";
import healthRouter from "./routes/health.js";
import authRouter from "./routes/auth.js";
import adminRouter from "./routes/admin.js";
import challengesRouter from "./routes/challenges.js";

const allowedOrigins = (process.env.CORS_ORIGINS || "http://localhost:3000").split(",");

const app = express();

app.use(helmet());
app.use(cors({ origin: allowedOrigins }));
app.use(express.json());

app.use("/health", healthRouter);
app.use("/auth", authRouter);
app.use("/admin", adminRouter);
app.use("/challenges", challengesRouter);

export default app;