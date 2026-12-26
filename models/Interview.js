import mongoose from "mongoose";
import { ROLES } from "./Question";

export const QUESTIONS_PER_INTERVIEW = 5;

const answerSchema = new mongoose.Schema(
  {
    // Set when the interview starts
    questionId: { type: mongoose.Schema.Types.ObjectId, ref: "Question", required: true },
    questionText: { type: String, required: true },
    // Set when the question is answered
    userAnswer: { type: String, default: null, minlength: 1, maxlength: 2000 },
    score: {
      type: Number,
      default: null,
      min: 0,
      max: 10,
      validate: {
        validator: (value) => value === null || Number.isInteger(value),
        message: "Score must be a whole number",
      },
    },
    feedback: { type: String, default: null },
    modelAnswer: { type: String, default: null },
    answeredAt: { type: Date, default: null },
  },
  { _id: false }
);

const interviewSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    role: { type: String, required: true, enum: ROLES },
    status: { type: String, enum: ["in_progress", "completed"], default: "in_progress" },
    currentIndex: { type: Number, default: 0, min: 0, max: QUESTIONS_PER_INTERVIEW },
    totalScore: { type: Number, default: 0, min: 0, max: QUESTIONS_PER_INTERVIEW * 10 },
    answers: {
      type: [answerSchema],
      required: true,
      validate: {
        validator: (list) => list.length === QUESTIONS_PER_INTERVIEW,
        message: `An interview must have exactly ${QUESTIONS_PER_INTERVIEW} questions`,
      },
    },
    completedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

interviewSchema.index({ userId: 1, createdAt: -1 });

export default mongoose.models.Interview || mongoose.model("Interview", interviewSchema);
