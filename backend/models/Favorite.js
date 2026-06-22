import mongoose from "mongoose";

const favoriteSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    type: { type: String, enum: ["driver", "constructor"], required: true },
    refId: { type: String, required: true },
    label: String,
  },
  { timestamps: true }
);

favoriteSchema.index({ user: 1, type: 1, refId: 1 }, { unique: true });

export default mongoose.model("Favorite", favoriteSchema);
