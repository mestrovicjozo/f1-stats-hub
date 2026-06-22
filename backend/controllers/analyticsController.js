import asyncHandler from "express-async-handler";
import Result from "../models/Result.js";
import Driver from "../models/Driver.js";
import Constructor from "../models/Constructor.js";

// Najuspješniji vozači u bazi (po pobjedama)
export const topWinners = asyncHandler(async (req, res) => {
  const limit = Number(req.query.limit) || 10;
  const rows = await Result.aggregate([
    { $match: { position: 1 } },
    { $group: { _id: "$driverId", wins: { $sum: 1 } } },
    { $sort: { wins: -1 } },
    { $limit: limit },
  ]);
  const drivers = await Driver.find({ driverId: { $in: rows.map((r) => r._id) } });
  const dById = Object.fromEntries(drivers.map((d) => [d.driverId, d]));
  res.json(
    rows.map((r) => ({
      driverId: r._id,
      driver: dById[r._id] || null,
      wins: r.wins,
    }))
  );
});

// Prosječna pozicija polazne grid pozicije vs završne (DNF se ne broji)
export const gridVsFinish = asyncHandler(async (req, res) => {
  const rows = await Result.aggregate([
    { $match: { position: { $ne: null }, grid: { $gte: 1 } } },
    {
      $group: {
        _id: "$grid",
        avgFinish: { $avg: "$position" },
        samples: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
    { $limit: 25 },
  ]);
  res.json(
    rows.map((r) => ({
      grid: r._id,
      avgFinish: Number(r.avgFinish.toFixed(2)),
      samples: r.samples,
    }))
  );
});

// Bodovi po nacionalnosti vozača u određenoj sezoni
export const pointsByNationality = asyncHandler(async (req, res) => {
  const season = Number(req.query.season);
  const match = season ? { season } : {};
  const rows = await Result.aggregate([
    { $match: match },
    {
      $lookup: {
        from: "drivers",
        localField: "driverId",
        foreignField: "driverId",
        as: "driver",
      },
    },
    { $unwind: "$driver" },
    {
      $group: {
        _id: "$driver.nationality",
        points: { $sum: "$points" },
        drivers: { $addToSet: "$driverId" },
      },
    },
    {
      $project: {
        _id: 0,
        nationality: "$_id",
        points: 1,
        driversCount: { $size: "$drivers" },
      },
    },
    { $sort: { points: -1 } },
  ]);
  res.json(rows);
});

// Konstruktor ranking po sezonama (heatmap-style)
export const constructorBySeason = asyncHandler(async (req, res) => {
  const rows = await Result.aggregate([
    {
      $group: {
        _id: { season: "$season", constructorId: "$constructorId" },
        points: { $sum: "$points" },
      },
    },
    { $sort: { "_id.season": 1, points: -1 } },
  ]);
  res.json(rows);
});

// Sažetak (broj dokumenata u svakoj kolekciji - za prikaz na home)
export const summary = asyncHandler(async (req, res) => {
  const [drivers, constructors, races, results] = await Promise.all([
    Driver.estimatedDocumentCount(),
    Constructor.estimatedDocumentCount(),
    Result.distinct("race").then((r) => r.length),
    Result.estimatedDocumentCount(),
  ]);
  const seasons = await Result.distinct("season");
  res.json({
    drivers,
    constructors,
    races,
    results,
    seasons: seasons.sort((a, b) => b - a),
  });
});
