import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import TestDrive from "@/models/TestDrive";
import { requireAdmin } from "@/lib/admin-auth";

export async function PATCH(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const auth = requireAdmin(request);
  if (!auth.authorized) return auth.response;
  try {
    await connectDB();
    const { id } = await context.params;
    const body = await request.json();
    const allowedStatuses = ["pending", "confirmed", "rescheduled", "rejected", "completed"];
    if (body.status !== undefined && !allowedStatuses.includes(body.status)) return NextResponse.json({ message: "Invalid test drive status." }, { status: 400 });
    const update: Record<string, unknown> = {};
    if (body.status !== undefined) update.status = body.status;
    if (body.adminNotes !== undefined) update.adminNotes = String(body.adminNotes).slice(0, 5000);
    if (body.preferredDate) {
      const date = new Date(body.preferredDate);
      if (Number.isNaN(date.getTime())) return NextResponse.json({ message: "Invalid preferred date." }, { status: 400 });
      update.preferredDate = date;
    }
    if (body.preferredTime) update.preferredTime = String(body.preferredTime).slice(0, 20);
    const requestRecord = await TestDrive.findByIdAndUpdate(id, update, { new: true, runValidators: true });
    if (!requestRecord) return NextResponse.json({ message: "Test drive request not found." }, { status: 404 });
    return NextResponse.json({ request: requestRecord });
  } catch (error) {
    console.error("Admin test drive PATCH error:", error);
    return NextResponse.json({ message: "Unable to update test drive request." }, { status: 500 });
  }
}
