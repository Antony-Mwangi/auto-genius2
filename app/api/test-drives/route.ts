import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import TestDrive from "@/models/TestDrive";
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
    const carId = typeof body.carId === "string" ? body.carId : "";
    const fullName = typeof body.fullName === "string" ? body.fullName.trim().slice(0, 100) : "";
    const phone = typeof body.phone === "string" ? body.phone.trim().slice(0, 30) : "";
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase().slice(0, 160) : "";
    const preferredTime = typeof body.preferredTime === "string" ? body.preferredTime.trim().slice(0, 20) : "";
    const preferredDate = typeof body.preferredDate === "string" ? new Date(`${body.preferredDate}T12:00:00`) : null;
    const notes = typeof body.notes === "string" ? body.notes.trim().slice(0, 3000) : "";

    if (!mongoose.isValidObjectId(carId) || !fullName || !phone || !email || !preferredTime || !preferredDate || Number.isNaN(preferredDate.getTime())) {
      return NextResponse.json({ message: "Please provide all required test drive details." }, { status: 400 });
    }
    if (preferredDate.getTime() < Date.now() - 24 * 60 * 60 * 1000) return NextResponse.json({ message: "Preferred date cannot be in the past." }, { status: 400 });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return NextResponse.json({ message: "Please enter a valid email address." }, { status: 400 });
    if (!(await Car.exists({ _id: carId }))) return NextResponse.json({ message: "Vehicle not found." }, { status: 404 });

    await TestDrive.create({ car: carId, fullName, phone, email, preferredDate, preferredTime, notes });
    return NextResponse.json({ message: "Test drive request submitted. Confirmation is subject to administrator approval." }, { status: 201 });
  } catch (error) {
    console.error("Test drive POST error:", error);
    return NextResponse.json({ message: "Unable to submit test drive request." }, { status: 500 });
  }
}
