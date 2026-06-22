import asyncHandler from "express-async-handler";
import Favorite from "../models/Favorite.js";

export const listFavorites = asyncHandler(async (req, res) => {
  const favs = await Favorite.find({ user: req.user.id }).sort({ createdAt: -1 });
  res.json(favs);
});

export const addFavorite = asyncHandler(async (req, res) => {
  const { type, refId, label } = req.body;
  if (!["driver", "constructor"].includes(type) || !refId) {
    res.status(400);
    throw new Error("Neispravan tip ili refId");
  }
  try {
    const fav = await Favorite.create({ user: req.user.id, type, refId, label });
    res.status(201).json(fav);
  } catch (e) {
    if (e.code === 11000) {
      res.status(409);
      throw new Error("Već je u omiljenima");
    }
    throw e;
  }
});

export const removeFavorite = asyncHandler(async (req, res) => {
  const fav = await Favorite.findOneAndDelete({
    _id: req.params.id,
    user: req.user.id,
  });
  if (!fav) {
    res.status(404);
    throw new Error("Stavka nije pronađena");
  }
  res.json({ id: req.params.id });
});
