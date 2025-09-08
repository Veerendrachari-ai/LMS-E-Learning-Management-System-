import mongoose from "mongoose";

const payment = new mongoose.Schema({
  sessionId: { type: String, required: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  course: { type: mongoose.Schema.Types.ObjectId, ref: "Course", required: true },
  amount: Number,
  status: String,
}, { timestamps: true });

export default mongoose.model("Payment", payment);
