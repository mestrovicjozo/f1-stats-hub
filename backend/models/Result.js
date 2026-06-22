import mongoose from "mongoose";

const resultSchema = new mongoose.Schema(
  {
    race: { type: mongoose.Schema.Types.ObjectId, ref: "Race", required: true, index: true },
    season: { type: Number, required: true, index: true },
    round: { type: Number, required: true },
    driverId: { type: String, required: true, index: true },
    constructorId: { type: String, required: true, index: true },
    number: String,
    position: Number,
    positionText: String,
    points: Number,
    grid: Number,
    laps: Number,
    status: String,
    timeMillis: Number,
    fastestLapRank: Number,
    fastestLapTime: String,
    fastestLapAvgSpeed: Number,
  },
  { timestamps: true }
);

resultSchema.index({ season: 1, round: 1, driverId: 1 }, { unique: true });

export default mongoose.model("Result", resultSchema);
