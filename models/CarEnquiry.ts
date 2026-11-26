import mongoose, { Schema } from "mongoose";

const CarEnquirySchema = new Schema(
  {
    car: { type: Schema.Types.ObjectId, ref: "Car", required: true, index: true },
    fullName: { type: String, required: true, trim: true, maxlength: 100 },
    phone: { type: String, required: true, trim: true, maxlength: 30 },
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: 160 },
    message: { type: String, required: true, trim: true, maxlength: 3000 },
    status: { type: String, enum: ["new", "contacted", "negotiating", "converted", "closed"], default: "new", index: true },
    adminNotes: { type: String, trim: true, maxlength: 5000, default: "" },
  },
  { timestamps: true }
);

CarEnquirySchema.index({ status: 1, createdAt: -1 });

export default mongoose.models.CarEnquiry || mongoose.model("CarEnquiry", CarEnquirySchema);
