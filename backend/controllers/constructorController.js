import asyncHandler from "express-async-handler";
import Constructor from "../models/Constructor.js";
import Result from "../models/Result.js";

export const listConstructors = asyncHandler(async (req, res) => {
  const { q } = req.query;
  const filter = {};
  if (q) {
    const rx = new RegExp(q, "i");
    filter.$or = [{ name: rx }, { constructorId: rx }];
  }
  const list = await Constructor.find(filter).sort({ name: 1 }).limit(500);
  res.json(list);
});

export const getConstructor = asyncHandler(async (req, res) => {
  const c = await Constructor.findOne({ constructorId: req.params.constructorId });
  if (!c) {
    res.status(404);
    throw new Error("Konstruktor nije pronađen");
  }

  const stats = await Result.aggregate([
    { $match: { constructorId: c.constructorId } },
    {
      $group: {
        _id: "$constructorId",
        entries: { $sum: 1 },
        wins: { $sum: { $cond: [{ $eq: ["$position", 1] }, 1, 0] } },
        podiums: { $sum: { $cond: [{ $lte: ["$position", 3] }, 1, 0] } },
        points: { $sum: "$points" },
        seasons: { $addToSet: "$season" },
      },
    },
  ]);

  res.json({
    constructor: c,
    stats: stats[0]
      ? { ...stats[0], seasonsCount: stats[0].seasons.length }
      : null,
  });
});
