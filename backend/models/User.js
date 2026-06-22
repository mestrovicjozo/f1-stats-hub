import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, "Ime je obavezno"] },
    email: {
      type: String,
      required: [true, "Email je obavezan"],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: { type: String, required: [true, "Lozinka je obavezna"] },
  },
  { timestamps: true }
);

export default mongoose.model("User", userSchema);
