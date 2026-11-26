import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import CallbackRequest from "@/models/CallbackRequest";
import Car from "@/models/Car";

const publicLimits = new Map<string, { count: number; resetAt: number }>();

function isAllowed(ip: string) {
  const now = Date.now();
  const entry = publicLimits.get(ip);
  if (!entry || entry.resetAt <= now) {
    publicLimits.set(ip, { count: 1, resetAt: now + 10 * 60 * 1000 });
    return true;
  }
  if (entry.count >= 8) return false;
  entry.count += 1;
  return true;
}

export async function POST(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (!isAllowed(ip)) return NextResponse.json({ message: "Too many requests. Please try again later." }, { status: 429 });

  try {
    await connectDB();
    const body = await request.json();
    const phone = typeof body.phone === "string" ? body.phone.trim().slice(0, 30) : "";
    const preferredTime = typeof body.preferredTime === "string" ? body.preferredTime.trim().slice(0, 100) : "";
    const fullName = typeof body.fullName === "string" ? body.fullName.trim().slice(0, 100) : "";
    const carId = typeof body.carId === "string" ? body.carId : undefined;

    if (!phone || !preferredTime) return NextResponse.json({ message: "Phone number and preferred contact time are required." }, { status: 400 });
    if (carId && !mongoose.isValidObjectId(carId)) return NextResponse.json({ message: "Invalid vehicle." }, { status: 400 });
    if (carId && !(await Car.exists({ _id: carId }))) return NextResponse.json({ message: "Vehicle not found." }, { status: 404 });

    await CallbackRequest.create({ car: carId, fullName, phone, preferredTime });
    return NextResponse.json({ message: "Call-back request submitted. Our team will follow up with you." }, { status: 201 });
  } catch (error) {
    console.error("Callback request POST error:", error);
    return NextResponse.json({ message: "Unable to submit call-back request." }, { status: 500 });
  }
}
