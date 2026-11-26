import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import TestDrive from "@/models/TestDrive";
import { requireAdmin } from "@/lib/admin-auth";

export async function GET(request: NextRequest) {
  const auth = requireAdmin(request);
  if (!auth.authorized) return auth.response;
  try {
    await connectDB();
    const requests = await TestDrive.find().populate("car", "title make model year referenceNumber slug").sort({ preferredDate: 1 }).lean();
    return NextResponse.json({ requests });
  } catch (error) {
    console.error("Admin test drives GET error:", error);
    return NextResponse.json({ message: "Unable to load test drive requests." }, { status: 500 });
  }
}
