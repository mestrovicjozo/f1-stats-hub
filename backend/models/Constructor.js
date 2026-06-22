import mongoose from "mongoose";

const constructorSchema = new mongoose.Schema(
  {
    constructorId: { type: String, required: true, unique: true, index: true },
    name: String,
    nationality: String,
    url: String,
  },
  { timestamps: true }
);

export default mongoose.model("Constructor", constructorSchema);
