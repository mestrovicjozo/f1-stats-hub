import asyncHandler from "express-async-handler";
import Driver from "../models/Driver.js";
import Result from "../models/Result.js";

export const listDrivers = asyncHandler(async (req, res) => {
  const { q, nationality } = req.query;
  const filter = {};
  if (nationality) filter.nationality = nationality;
  if (q) {
    const rx = new RegExp(q, "i");
    filter.$or = [
      { givenName: rx },
      { familyName: rx },
      { code: rx },
      { driverId: rx },
    ];
  }
  const drivers = await Driver.find(filter).sort({ familyName: 1 }).limit(500);
  res.json(drivers);
});

export const getDriver = asyncHandler(async (req, res) => {
  const driver = await Driver.findOne({ driverId: req.params.driverId });
  if (!driver) {
    res.status(404);
    throw new Error("Vozač nije pronađen");
  }

  const stats = await Result.aggregate([
    { $match: { driverId: driver.driverId } },
    {
      $group: {
        _id: "$driverId",
        starts: { $sum: 1 },
        wins: { $sum: { $cond: [{ $eq: ["$position", 1] }, 1, 0] } },
        podiums: { $sum: { $cond: [{ $lte: ["$position", 3] }, 1, 0] } },
        points: { $sum: "$points" },
        avgPosition: { $avg: "$position" },
        seasons: { $addToSet: "$season" },
      },
    },
  ]);

  const recent = await Result.find({ driverId: driver.driverId })
    .sort({ season: -1, round: -1 })
    .limit(15)
    .populate("race", "raceName season round date");

  res.json({
    driver,
    stats: stats[0]
      ? {
          ...stats[0],
          seasonsCount: stats[0].seasons.length,
          avgPosition: stats[0].avgPosition
            ? Number(stats[0].avgPosition.toFixed(2))
            : null,
        }
      : null,
    recent,
  });
});
