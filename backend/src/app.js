import express from "express";
import cors from "cors";
import helmet from "helmet";
import healthRouter from "./routes/health.js";
import authRouter from "./routes/auth.js";

const allowedOrigins = (process.env.CORS_ORIGINS || "http://localhost:3000").split(",");

const app = express();

app.use(helmet());
app.use(cors({ origin: allowedOrigins }));
app.use(express.json());

app.use("/health", healthRouter);
app.use("/auth", authRouter);

export default app;