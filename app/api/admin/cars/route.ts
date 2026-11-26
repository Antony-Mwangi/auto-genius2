import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Car from "@/models/Car";
import { requireAdmin } from "@/lib/admin-auth";

export async function GET(request: NextRequest) {
  const auth = requireAdmin(request);
  if (!auth.authorized) return auth.response;
  try {
    await connectDB();
    const cars = await Car.find().sort({ createdAt: -1 }).lean();
    return NextResponse.json({ cars });
  } catch (error) {
    console.error("Admin cars GET error:", error);
    return NextResponse.json({ message: "Unable to load vehicles." }, { status: 500 });
  }
}
