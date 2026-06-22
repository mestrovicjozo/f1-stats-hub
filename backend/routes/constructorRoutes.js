import { Router } from "express";
import {
  listConstructors,
  getConstructor,
} from "../controllers/constructorController.js";

const router = Router();
router.get("/", listConstructors);
router.get("/:constructorId", getConstructor);
export default router;
