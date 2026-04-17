import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./utils/db.js";
import userRoute from "./routes/user.route.js";
import companyRoute from "./routes/company.route.js";
import jobRoute from "./routes/job.route.js";
import applicationRoute from "./routes/application.route.js";

dotenv.config();

const FRONTEND_URL = process.env.FRONTEND_URL || "";

const parseOrigins = (value) =>
  value
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

const corsOptions = {
  origin(origin, callback) {
    const allowed = parseOrigins(FRONTEND_URL);
    if (!origin) {
      return callback(null, true);
    }
    if (allowed.length === 0) {
      if (process.env.VERCEL) {
        return callback(null, false);
      }
      return callback(null, true);
    }
    return callback(null, allowed.includes(origin));
  },
  credentials: true,
};

const app = express();

app.use(cors(corsOptions));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.get("/health", (_req, res) => {
  res.status(200).type("text/plain").send("ok");
});

let dbInitPromise;
app.use(async (req, res, next) => {
  try {
    if (!dbInitPromise) {
      dbInitPromise = connectDB();
    }
    await dbInitPromise;
    next();
  } catch (err) {
    next(err);
  }
});

app.get("/", (req, res) => {
  res.send("API is running.");
});

app.use("/api/user", userRoute);
app.use("/api/company", companyRoute);
app.use("/api/job", jobRoute);
app.use("/api/application", applicationRoute);

app.use((err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }
  console.error(err);
  const message =
    err instanceof Error ? err.message : "Internal server error";
  res.status(500).json({ message });
});

export default app;
