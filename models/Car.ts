import mongoose, { Schema } from "mongoose";

export interface ICarImage {
  url: string;
  publicId?: string;
  width?: number;
  height?: number;
  isPrimary: boolean;
}

const CarImageSchema = new Schema<ICarImage>(
  {
    url: { type: String, required: true },
    publicId: { type: String },
    width: { type: Number },
    height: { type: Number },
    isPrimary: { type: Boolean, default: false },
  },
  { _id: true }
);

const CarSchema = new Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 160 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    make: { type: String, required: true, trim: true, index: true },
    model: { type: String, required: true, trim: true, index: true },
    year: { type: Number, required: true, min: 1900, max: 2100, index: true },
    price: { type: Number, required: true, min: 0 },
    negotiable: { type: Boolean, default: false },
    mileage: { type: Number, required: true, min: 0, index: true },
    fuelType: { type: String, required: true, enum: ["Petrol", "Diesel", "Hybrid", "Electric", "Plug-in Hybrid"], index: true },
    transmission: { type: String, required: true, enum: ["Automatic", "Manual", "CVT", "DCT"], index: true },
    engineCapacity: { type: String, trim: true },
    bodyType: { type: String, required: true, enum: ["SUV", "Sedan", "Hatchback", "Pickup", "Coupe", "Convertible", "Van", "Wagon", "Minivan"], index: true },
    exteriorColor: { type: String, trim: true },
    interiorColor: { type: String, trim: true },
    driveType: { type: String, enum: ["FWD", "RWD", "AWD", "4WD"], trim: true },
    doors: { type: Number, min: 2, max: 6 },
    seats: { type: Number, min: 1, max: 30 },
    condition: { type: String, required: true, enum: ["New", "Used", "Certified Pre-Owned"], index: true },
    location: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true, maxlength: 10000 },
    features: [{ type: String, trim: true, maxlength: 120 }],
    registrationInfo: { type: String, trim: true, maxlength: 300 },
    referenceNumber: { type: String, required: true, unique: true, trim: true, index: true },
    images: { type: [CarImageSchema], default: [] },
    featured: { type: Boolean, default: false, index: true },
    published: { type: Boolean, default: true, index: true },
    availability: { type: String, enum: ["available", "reserved", "sold"], default: "available", index: true },
  },
  { timestamps: true }
);

CarSchema.index({ make: 1, model: 1, year: -1, price: 1 });
CarSchema.index({ title: "text", make: "text", model: "text", description: "text", features: "text" });

export default mongoose.models.Car || mongoose.model("Car", CarSchema);
