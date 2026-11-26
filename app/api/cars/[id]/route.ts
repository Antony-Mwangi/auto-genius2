import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import Car from "@/models/Car";
import cloudinary from "@/lib/cloudinary";
import { requireAdmin } from "@/lib/admin-auth";

function slugify(value: string) {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

function cleanText(value: unknown, maxLength: number) {
  if (typeof value !== "string") return "";
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim().slice(0, maxLength);
}

export async function GET(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    await connectDB();
    const { id } = await context.params;
    const car = mongoose.isValidObjectId(id)
      ? await Car.findById(id).lean()
      : await Car.findOne({ slug: id }).lean();
    if (!car) return NextResponse.json({ message: "Vehicle not found." }, { status: 404 });
    if (car.published === false) {
      const auth = requireAdmin(request);
      if (!auth.authorized) return NextResponse.json({ message: "Vehicle not found." }, { status: 404 });
    }
    return NextResponse.json({ car });
  } catch (error) {
    console.error("Car GET error:", error);
    return NextResponse.json({ message: "Unable to load vehicle." }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const auth = requireAdmin(request);
  if (!auth.authorized) return auth.response;

  try {
    await connectDB();
    const { id } = await context.params;
    const car = await Car.findById(id);
    if (!car) return NextResponse.json({ message: "Vehicle not found." }, { status: 404 });

    const contentType = request.headers.get("content-type") || "";
    if (contentType.includes("application/json")) {
      const body = await request.json();
      const editable = [
        "title", "make", "model", "year", "price", "negotiable", "mileage", "fuelType", "transmission",
        "engineCapacity", "bodyType", "exteriorColor", "interiorColor", "driveType", "doors", "seats",
        "condition", "location", "description", "features", "registrationInfo", "referenceNumber",
        "featured", "published", "availability"
      ];
      for (const key of editable) {
        if (Object.prototype.hasOwnProperty.call(body, key)) {
          (car as unknown as Record<string, unknown>)[key] = body[key];
        }
      }
      await car.save();
      return NextResponse.json({ message: "Vehicle updated successfully.", car });
    }

    const formData = await request.formData();
    const fields: Record<string, unknown> = {};
    for (const key of ["title", "make", "model", "year", "price", "negotiable", "mileage", "fuelType", "transmission", "engineCapacity", "bodyType", "exteriorColor", "interiorColor", "driveType", "doors", "seats", "condition", "location", "description", "features", "registrationInfo", "referenceNumber", "featured", "published", "availability"]) {
      const value = formData.get(key);
      if (value !== null) fields[key] = value;
    }
    for (const [key, value] of Object.entries(fields)) {
      if (["negotiable", "featured", "published"].includes(key)) fields[key] = value === "true";
      else if (["year", "price", "mileage", "doors", "seats"].includes(key)) fields[key] = Number(value);
      else if (key === "features") fields[key] = String(value).split(",").map((item) => cleanText(item, 120)).filter(Boolean);
      else fields[key] = cleanText(value, key === "description" ? 10000 : key === "title" ? 160 : 300);
    }
    Object.assign(car, fields);

    if (fields.title || fields.make || fields.model || fields.year) {
      const base = `${cleanText(fields.make as string, 60) || car.make}-${cleanText(fields.model as string, 60) || car.model}-${fields.year || car.year}-${slugify(cleanText(fields.title as string, 160) || car.title)}`;
      car.slug = slugify(base);
    }

    const existingImagesJson = cleanText(formData.get("existingImages"), 20000);
    if (existingImagesJson) {
      try {
        const existing = JSON.parse(existingImagesJson) as Array<{ url: string; publicId?: string; isPrimary: boolean }>;
        car.images = existing.map((image) => ({ url: image.url, publicId: image.publicId, isPrimary: image.isPrimary }));
      } catch {
        return NextResponse.json({ message: "Invalid existing image data." }, { status: 400 });
      }
    }

    const imageFiles = formData.getAll("images").filter((item): item is File => item instanceof File);
    for (const [index, file] of imageFiles.entries()) {
      if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) return NextResponse.json({ message: "Only JPEG, PNG, and WebP images are supported." }, { status: 400 });
      if (file.size > 8 * 1024 * 1024) return NextResponse.json({ message: "Each vehicle image must be 8 MB or smaller." }, { status: 400 });
      const buffer = Buffer.from(await file.arrayBuffer());
      const upload = await new Promise<{ secure_url: string; public_id: string; width: number; height: number }>((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream({ folder: "cars", transformation: [{ width: 1600, height: 1200, crop: "limit", quality: "auto", fetch_format: "auto" }] }, (error, result) =>
          error || !result ? reject(error) : resolve(result as unknown as { secure_url: string; public_id: string; width: number; height: number })
        );
        stream.end(buffer);
      });
      car.images.push({ url: upload.secure_url, publicId: upload.public_id, width: upload.width, height: upload.height, isPrimary: car.images.length === 0 && index === 0 });
    }

    await car.save();
    return NextResponse.json({ message: "Vehicle updated successfully.", car });
  } catch (error) {
    console.error("Car PATCH error:", error);
    return NextResponse.json({ message: "Unable to update vehicle." }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const auth = requireAdmin(request);
  if (!auth.authorized) return auth.response;

  try {
    await connectDB();
    const { id } = await context.params;
    const car = await Car.findById(id);
    if (!car) return NextResponse.json({ message: "Vehicle not found." }, { status: 404 });
    for (const image of car.images) {
      if (image.publicId) await cloudinary.uploader.destroy(image.publicId).catch(() => undefined);
    }
    await Car.findByIdAndDelete(id);
    return NextResponse.json({ message: "Vehicle deleted successfully." });
  } catch (error) {
    console.error("Car DELETE error:", error);
    return NextResponse.json({ message: "Unable to delete vehicle." }, { status: 500 });
  }
}
