import mongoose from "mongoose";

export const ROLES = ["frontend", "backend", "mern"];

const questionSchema = new mongoose.Schema(
  {
    role: { type: String, required: true, enum: ROLES },
    text: { type: String, required: true, trim: true },
    // Server only
    keywords: {
      type: [{ type: String, lowercase: true, trim: true }],
      required: true,
      select: false,
      validate: {
        validator: (list) => list.length > 0,
        message: "At least 1 keyword is required",
      },
    },
    // Server only until the question is answered
    modelAnswer: { type: String, required: true, select: false },
  },
  { timestamps: true }
);

questionSchema.index({ role: 1, text: 1 }, { unique: true });

export default mongoose.models.Question || mongoose.model("Question", questionSchema);
