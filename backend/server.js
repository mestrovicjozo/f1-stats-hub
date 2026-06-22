import "dotenv/config";
import express from "express";
import cors from "cors";
import { connectDB } from "./config/db.js";
import { notFound, errorHandler } from "./middleware/errorMiddleware.js";
import Driver from "./models/Driver.js";
import { runImport, resolveSeasons } from "./scripts/importErgast.js";

import userRoutes from "./routes/userRoutes.js";
import driverRoutes from "./routes/driverRoutes.js";
import constructorRoutes from "./routes/constructorRoutes.js";
import raceRoutes from "./routes/raceRoutes.js";
import favoriteRoutes from "./routes/favoriteRoutes.js";
import analyticsRoutes from "./routes/analyticsRoutes.js";

const PORT = process.env.PORT || 5000;

async function start() {
  const { mode } = await connectDB();

  // Auto-seed when DB is empty (essential for in-memory mode).
  const driverCount = await Driver.estimatedDocumentCount();
  if (driverCount === 0) {
    const seasons = resolveSeasons(process.env.SEED_SEASONS || "2023,2024");
    console.log(`Empty DB (${mode} mode). Auto-seeding ${seasons.length} season(s) in background…`);
    // Fire-and-forget so the API starts responding immediately.
    runImport(seasons)
      .then(() => console.log("Auto-seed finished."))
      .catch((e) => console.error("Auto-seed failed:", e.message));
  } else {
    console.log(`DB already has ${driverCount} drivers. Skipping auto-seed.`);
  }

  const app = express();
  app.use(cors());
  app.use(express.json({ limit: "1mb" }));

  app.get("/api/health", (req, res) =>
    res.json({ ok: true, time: new Date().toISOString() })
  );

  app.use("/api/users", userRoutes);
  app.use("/api/drivers", driverRoutes);
  app.use("/api/constructors", constructorRoutes);
  app.use("/api/seasons", raceRoutes);
  app.use("/api/favorites", favoriteRoutes);
  app.use("/api/analytics", analyticsRoutes);

  app.use(notFound);
  app.use(errorHandler);

  app.listen(PORT, () => console.log(`Backend sluša na :${PORT}`));
}

start().catch((err) => {
  console.error("Pokretanje nije uspjelo:", err);
  process.exit(1);
});
