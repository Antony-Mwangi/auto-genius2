import mongoose, { Schema } from "mongoose";

const CallbackRequestSchema = new Schema(
  {
    car: { type: Schema.Types.ObjectId, ref: "Car", required: false, index: true },
    fullName: { type: String, trim: true, maxlength: 100, default: "" },
    phone: { type: String, required: true, trim: true, maxlength: 30 },
    preferredTime: { type: String, required: true, trim: true, maxlength: 100 },
    status: { type: String, enum: ["pending", "completed", "cancelled"], default: "pending", index: true },
    adminNotes: { type: String, trim: true, maxlength: 5000, default: "" },
  },
  { timestamps: true }
);

CallbackRequestSchema.index({ status: 1, createdAt: -1 });

export default mongoose.models.CallbackRequest || mongoose.model("CallbackRequest", CallbackRequestSchema);
