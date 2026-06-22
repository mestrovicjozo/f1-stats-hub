import asyncHandler from "express-async-handler";
import Race from "../models/Race.js";
import Result from "../models/Result.js";
import Driver from "../models/Driver.js";
import Constructor from "../models/Constructor.js";

export const listSeasons = asyncHandler(async (req, res) => {
  const seasons = await Race.distinct("season");
  seasons.sort((a, b) => b - a);
  res.json(seasons);
});

export const listRaces = asyncHandler(async (req, res) => {
  const season = Number(req.params.season);
  const races = await Race.find({ season }).sort({ round: 1 });
  res.json(races);
});

export const getRace = asyncHandler(async (req, res) => {
  const season = Number(req.params.season);
  const round = Number(req.params.round);
  const race = await Race.findOne({ season, round });
  if (!race) {
    res.status(404);
    throw new Error("Utrka nije pronađena");
  }

  const results = await Result.find({ race: race._id }).sort({ position: 1 });

  const driverIds = [...new Set(results.map((r) => r.driverId))];
  const constructorIds = [...new Set(results.map((r) => r.constructorId))];

  const [drivers, constructors] = await Promise.all([
    Driver.find({ driverId: { $in: driverIds } }),
    Constructor.find({ constructorId: { $in: constructorIds } }),
  ]);

  const dById = Object.fromEntries(drivers.map((d) => [d.driverId, d]));
  const cById = Object.fromEntries(constructors.map((c) => [c.constructorId, c]));

  res.json({
    race,
    results: results.map((r) => ({
      ...r.toObject(),
      driver: dById[r.driverId] || null,
      constructor: cById[r.constructorId] || null,
    })),
  });
});

export const getDriverStandings = asyncHandler(async (req, res) => {
  const season = Number(req.params.season);
  const rows = await Result.aggregate([
    { $match: { season } },
    {
      $group: {
        _id: "$driverId",
        points: { $sum: "$points" },
        wins: { $sum: { $cond: [{ $eq: ["$position", 1] }, 1, 0] } },
        podiums: { $sum: { $cond: [{ $lte: ["$position", 3] }, 1, 0] } },
        constructorId: { $last: "$constructorId" },
      },
    },
    { $sort: { points: -1, wins: -1 } },
  ]);

  const drivers = await Driver.find({ driverId: { $in: rows.map((r) => r._id) } });
  const dById = Object.fromEntries(drivers.map((d) => [d.driverId, d]));
  res.json(
    rows.map((r, i) => ({
      position: i + 1,
      driverId: r._id,
      driver: dById[r._id] || null,
      constructorId: r.constructorId,
      points: r.points,
      wins: r.wins,
      podiums: r.podiums,
    }))
  );
});

export const getConstructorStandings = asyncHandler(async (req, res) => {
  const season = Number(req.params.season);
  const rows = await Result.aggregate([
    { $match: { season } },
    {
      $group: {
        _id: "$constructorId",
        points: { $sum: "$points" },
        wins: { $sum: { $cond: [{ $eq: ["$position", 1] }, 1, 0] } },
        podiums: { $sum: { $cond: [{ $lte: ["$position", 3] }, 1, 0] } },
      },
    },
    { $sort: { points: -1, wins: -1 } },
  ]);

  const cs = await Constructor.find({ constructorId: { $in: rows.map((r) => r._id) } });
  const cById = Object.fromEntries(cs.map((c) => [c.constructorId, c]));
  res.json(
    rows.map((r, i) => ({
      position: i + 1,
      constructorId: r._id,
      constructor: cById[r._id] || null,
      points: r.points,
      wins: r.wins,
      podiums: r.podiums,
    }))
  );
});
