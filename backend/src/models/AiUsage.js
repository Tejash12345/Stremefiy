import mongoose from "mongoose";

// How often someone asked the AI in one clock hour. Old hours delete themselves.
const aiUsageSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  hour: {
    type: Date,
    required: true,
    expires: 2 * 60 * 60,
  },
  count: {
    type: Number,
    default: 0,
  },
});

aiUsageSchema.index({ user: 1, hour: 1 }, { unique: true });

const AiUsage = mongoose.model("AiUsage", aiUsageSchema);

export default AiUsage;
