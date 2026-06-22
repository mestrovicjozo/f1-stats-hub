import { Router } from "express";
import {
  topWinners,
  gridVsFinish,
  pointsByNationality,
  constructorBySeason,
  summary,
} from "../controllers/analyticsController.js";

const router = Router();
router.get("/summary", summary);
router.get("/top-winners", topWinners);
router.get("/grid-vs-finish", gridVsFinish);
router.get("/points-by-nationality", pointsByNationality);
router.get("/constructor-by-season", constructorBySeason);
export default router;
