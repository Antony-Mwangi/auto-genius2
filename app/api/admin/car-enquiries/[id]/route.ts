import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import CarEnquiry from "@/models/CarEnquiry";
import { requireAdmin } from "@/lib/admin-auth";

export async function PATCH(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const auth = requireAdmin(request);
  if (!auth.authorized) return auth.response;
  try {
    await connectDB();
    const { id } = await context.params;
    const body = await request.json();
    const allowedStatuses = ["new", "contacted", "negotiating", "converted", "closed"];
    if (body.status !== undefined && !allowedStatuses.includes(body.status)) return NextResponse.json({ message: "Invalid enquiry status." }, { status: 400 });
    const update: Record<string, unknown> = {};
    if (body.status !== undefined) update.status = body.status;
    if (body.adminNotes !== undefined) update.adminNotes = String(body.adminNotes).slice(0, 5000);
    const enquiry = await CarEnquiry.findByIdAndUpdate(id, update, { new: true, runValidators: true });
    if (!enquiry) return NextResponse.json({ message: "Enquiry not found." }, { status: 404 });
    return NextResponse.json({ enquiry });
  } catch (error) {
    console.error("Admin enquiry PATCH error:", error);
    return NextResponse.json({ message: "Unable to update enquiry." }, { status: 500 });
  }
}
