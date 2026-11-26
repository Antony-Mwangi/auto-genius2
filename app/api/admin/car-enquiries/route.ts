import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import CarEnquiry from "@/models/CarEnquiry";
import { requireAdmin } from "@/lib/admin-auth";

export async function GET(request: NextRequest) {
  const auth = requireAdmin(request);
  if (!auth.authorized) return auth.response;
  try {
    await connectDB();
    const enquiries = await CarEnquiry.find().populate("car", "title make model year referenceNumber slug").sort({ createdAt: -1 }).lean();
    return NextResponse.json({ enquiries });
  } catch (error) {
    console.error("Admin enquiries GET error:", error);
    return NextResponse.json({ message: "Unable to load enquiries." }, { status: 500 });
  }
}
