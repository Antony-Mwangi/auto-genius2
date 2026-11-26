import mongoose, { Schema } from "mongoose";

const TestDriveSchema = new Schema(
  {
    car: { type: Schema.Types.ObjectId, ref: "Car", required: true, index: true },
    fullName: { type: String, required: true, trim: true, maxlength: 100 },
    phone: { type: String, required: true, trim: true, maxlength: 30 },
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: 160 },
    preferredDate: { type: Date, required: true, index: true },
    preferredTime: { type: String, required: true, trim: true, maxlength: 20 },
    notes: { type: String, trim: true, maxlength: 3000, default: "" },
    status: { type: String, enum: ["pending", "confirmed", "rescheduled", "rejected", "completed"], default: "pending", index: true },
    adminNotes: { type: String, trim: true, maxlength: 5000, default: "" },
  },
  { timestamps: true }
);

TestDriveSchema.index({ status: 1, preferredDate: 1 });

export default mongoose.models.TestDrive || mongoose.model("TestDrive", TestDriveSchema);
