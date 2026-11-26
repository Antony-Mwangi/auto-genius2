import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import CallbackRequest from "@/models/CallbackRequest";
import { requireAdmin } from "@/lib/admin-auth";

export async function GET(request: NextRequest) {
  const auth = requireAdmin(request);
  if (!auth.authorized) return auth.response;
  try {
    await connectDB();
    const requests = await CallbackRequest.find().populate("car", "title make model year referenceNumber slug").sort({ createdAt: -1 }).lean();
    return NextResponse.json({ requests });
  } catch (error) {
    console.error("Admin callbacks GET error:", error);
    return NextResponse.json({ message: "Unable to load callback requests." }, { status: 500 });
  }
}
