import { Router } from "express";
import {
  listFavorites,
  addFavorite,
  removeFavorite,
} from "../controllers/favoriteController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = Router();
router.use(protect);
router.get("/", listFavorites);
router.post("/", addFavorite);
router.delete("/:id", removeFavorite);
export default router;
