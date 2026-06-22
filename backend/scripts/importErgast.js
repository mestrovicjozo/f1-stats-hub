import "dotenv/config";
import { connectDB, disconnectDB } from "../config/db.js";
import Driver from "../models/Driver.js";
import Constructor from "../models/Constructor.js";
import Race from "../models/Race.js";
import Result from "../models/Result.js";

const BASE = process.env.ERGAST_BASE || "https://api.jolpi.ca/ergast/f1";

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function fetchJson(path, attempt = 1) {
  const url = `${BASE}${path}`;
  const res = await fetch(url);
  if (res.status === 429 && attempt <= 5) {
    const wait = 1500 * attempt;
    console.warn(`429 from ${url}, retrying in ${wait}ms`);
    await sleep(wait);
    return fetchJson(path, attempt + 1);
  }
  if (!res.ok) throw new Error(`HTTP ${res.status} from ${url}`);
  return res.json();
}

async function importDrivers(season) {
  const data = await fetchJson(`/${season}/drivers.json?limit=100`);
  const drivers = data.MRData.DriverTable.Drivers;
  for (const d of drivers) {
    await Driver.updateOne(
      { driverId: d.driverId },
      {
        $set: {
          driverId: d.driverId,
          code: d.code,
          permanentNumber: d.permanentNumber,
          givenName: d.givenName,
          familyName: d.familyName,
          dateOfBirth: d.dateOfBirth,
          nationality: d.nationality,
          url: d.url,
        },
      },
      { upsert: true }
    );
  }
  console.log(`  drivers ${season}: ${drivers.length}`);
}

async function importConstructors(season) {
  const data = await fetchJson(`/${season}/constructors.json?limit=100`);
  const list = data.MRData.ConstructorTable.Constructors;
  for (const c of list) {
    await Constructor.updateOne(
      { constructorId: c.constructorId },
      {
        $set: {
          constructorId: c.constructorId,
          name: c.name,
          nationality: c.nationality,
          url: c.url,
        },
      },
      { upsert: true }
    );
  }
  console.log(`  constructors ${season}: ${list.length}`);
}

async function importRaces(season) {
  const data = await fetchJson(`/${season}/races.json?limit=100`);
  const races = data.MRData.RaceTable.Races;
  const ids = {};
  for (const r of races) {
    const doc = await Race.findOneAndUpdate(
      { season: Number(r.season), round: Number(r.round) },
      {
        $set: {
          season: Number(r.season),
          round: Number(r.round),
          raceName: r.raceName,
          date: r.date,
          time: r.time,
          url: r.url,
          circuit: r.Circuit
            ? {
                circuitId: r.Circuit.circuitId,
                circuitName: r.Circuit.circuitName,
                locality: r.Circuit.Location?.locality,
                country: r.Circuit.Location?.country,
              }
            : undefined,
        },
      },
      { upsert: true, new: true }
    );
    ids[r.round] = doc._id;
  }
  console.log(`  races ${season}: ${races.length}`);
  return ids;
}

function timeToMillis(t) {
  if (!t) return null;
  const m = /^(\d+):(\d+):(\d+)\.(\d+)$/.exec(t);
  if (m) {
    return (
      Number(m[1]) * 3600_000 +
      Number(m[2]) * 60_000 +
      Number(m[3]) * 1000 +
      Number(m[4])
    );
  }
  return null;
}

async function importResults(season, raceIds) {
  let offset = 0;
  let total = Infinity;
  let imported = 0;
  while (offset < total) {
    const data = await fetchJson(
      `/${season}/results.json?limit=100&offset=${offset}`
    );
    total = Number(data.MRData.total);
    const races = data.MRData.RaceTable.Races;
    for (const r of races) {
      const round = Number(r.round);
      const raceId = raceIds[round];
      if (!raceId) continue;
      for (const res of r.Results || []) {
        const driverId = res.Driver?.driverId;
        const constructorId = res.Constructor?.constructorId;
        if (!driverId || !constructorId) continue;
        await Result.updateOne(
          { season: Number(season), round, driverId },
          {
            $set: {
              race: raceId,
              season: Number(season),
              round,
              driverId,
              constructorId,
              number: res.number,
              position: res.position ? Number(res.position) : null,
              positionText: res.positionText,
              points: res.points ? Number(res.points) : 0,
              grid: res.grid ? Number(res.grid) : null,
              laps: res.laps ? Number(res.laps) : null,
              status: res.status,
              timeMillis: timeToMillis(res.Time?.time),
              fastestLapRank: res.FastestLap?.rank
                ? Number(res.FastestLap.rank)
                : null,
              fastestLapTime: res.FastestLap?.Time?.time,
              fastestLapAvgSpeed: res.FastestLap?.AverageSpeed?.speed
                ? Number(res.FastestLap.AverageSpeed.speed)
                : null,
            },
          },
          { upsert: true }
        );
        imported++;
      }
    }
    offset += 100;
    await sleep(250);
  }
  console.log(`  results ${season}: ${imported}`);
}

export function resolveSeasons(spec) {
  const s = String(spec || "").trim().toLowerCase();
  if (s === "all" || s === "*") {
    const current = new Date().getFullYear();
    const out = [];
    for (let y = 1950; y <= current; y++) out.push(y);
    return out;
  }
  return s
    .split(",")
    .map((x) => Number(x.trim()))
    .filter(Boolean);
}

// Reusable importer (does NOT manage the DB connection)
export async function runImport(seasons) {
  console.log(`Importing ${seasons.length} season(s): ${seasons[0]}–${seasons.at(-1)}`);
  for (const season of seasons) {
    console.log(`Season ${season}`);
    await importDrivers(season);
    await importConstructors(season);
    const raceIds = await importRaces(season);
    await importResults(season, raceIds);
  }
  console.log("Import complete.");
}

// CLI entry point
const isMain = import.meta.url === `file://${process.argv[1].replace(/\\/g, "/")}`;
if (isMain) {
  const seasons = resolveSeasons(process.env.SEED_SEASONS || "2023,2024");
  (async () => {
    await connectDB();
    try {
      await runImport(seasons);
    } finally {
      await disconnectDB();
    }
  })().catch(async (err) => {
    console.error("Import failed:", err);
    await disconnectDB().catch(() => {});
    process.exit(1);
  });
}
