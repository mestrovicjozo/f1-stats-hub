import { Router } from "express";
import { listDrivers, getDriver } from "../controllers/driverController.js";

const router = Router();
router.get("/", listDrivers);
router.get("/:driverId", getDriver);
export default router;
