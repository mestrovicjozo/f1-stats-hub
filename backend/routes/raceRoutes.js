import { Router } from "express";
import {
  listSeasons,
  listRaces,
  getRace,
  getDriverStandings,
  getConstructorStandings,
} from "../controllers/raceController.js";

const router = Router();
router.get("/seasons", listSeasons);
router.get("/:season/races", listRaces);
router.get("/:season/races/:round", getRace);
router.get("/:season/standings/drivers", getDriverStandings);
router.get("/:season/standings/constructors", getConstructorStandings);
export default router;
