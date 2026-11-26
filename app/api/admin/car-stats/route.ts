import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Car from "@/models/Car";
import CarEnquiry from "@/models/CarEnquiry";
import TestDrive from "@/models/TestDrive";
import CallbackRequest from "@/models/CallbackRequest";
import { requireAdmin } from "@/lib/admin-auth";

export async function GET(request: NextRequest) {
  const auth = requireAdmin(request);
  if (!auth.authorized) return auth.response;
  try {
    await connectDB();
    const [total, available, reserved, sold, totalEnquiries, newEnquiries, pendingTestDrives, pendingCallbacks] = await Promise.all([
      Car.countDocuments(),
      Car.countDocuments({ availability: "available" }),
      Car.countDocuments({ availability: "reserved" }),
      Car.countDocuments({ availability: "sold" }),
      CarEnquiry.countDocuments(),
      CarEnquiry.countDocuments({ status: "new" }),
      TestDrive.countDocuments({ status: "pending" }),
      CallbackRequest.countDocuments({ status: "pending" }),
    ]);
    return NextResponse.json({ stats: { total, available, reserved, sold, totalEnquiries, newEnquiries, pendingTestDrives, pendingCallbacks } });
  } catch (error) {
    console.error("Car stats GET error:", error);
    return NextResponse.json({ message: "Unable to load car statistics." }, { status: 500 });
  }
}
