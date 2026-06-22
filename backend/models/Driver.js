import mongoose from "mongoose";

const driverSchema = new mongoose.Schema(
  {
    driverId: { type: String, required: true, unique: true, index: true },
    code: String,
    permanentNumber: String,
    givenName: String,
    familyName: String,
    dateOfBirth: String,
    nationality: String,
    url: String,
  },
  { timestamps: true }
);

driverSchema.virtual("fullName").get(function () {
  return `${this.givenName ?? ""} ${this.familyName ?? ""}`.trim();
});

driverSchema.set("toJSON", { virtuals: true });

export default mongoose.model("Driver", driverSchema);
