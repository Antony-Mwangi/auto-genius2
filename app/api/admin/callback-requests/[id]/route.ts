import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import CallbackRequest from "@/models/CallbackRequest";
import { requireAdmin } from "@/lib/admin-auth";

export async function PATCH(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const auth = requireAdmin(request);
  if (!auth.authorized) return auth.response;
  try {
    await connectDB();
    const { id } = await context.params;
    const body = await request.json();
    if (body.status !== undefined && !["pending", "completed", "cancelled"].includes(body.status)) {
      return NextResponse.json({ message: "Invalid callback status." }, { status: 400 });
    }
    const update: Record<string, unknown> = {};
    if (body.status !== undefined) update.status = body.status;
    if (body.adminNotes !== undefined) update.adminNotes = String(body.adminNotes).slice(0, 5000);
    const requestRecord = await CallbackRequest.findByIdAndUpdate(id, update, { new: true, runValidators: true });
    if (!requestRecord) return NextResponse.json({ message: "Callback request not found." }, { status: 404 });
    return NextResponse.json({ request: requestRecord });
  } catch (error) {
    console.error("Admin callback PATCH error:", error);
    return NextResponse.json({ message: "Unable to update callback request." }, { status: 500 });
  }
}
