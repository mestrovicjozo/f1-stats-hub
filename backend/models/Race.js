import mongoose from "mongoose";

const circuitSchema = new mongoose.Schema(
  {
    circuitId: String,
    circuitName: String,
    locality: String,
    country: String,
  },
  { _id: false }
);

const raceSchema = new mongoose.Schema(
  {
    season: { type: Number, required: true, index: true },
    round: { type: Number, required: true },
    raceName: String,
    date: String,
    time: String,
    url: String,
    circuit: circuitSchema,
  },
  { timestamps: true }
);

raceSchema.index({ season: 1, round: 1 }, { unique: true });

export default mongoose.model("Race", raceSchema);
