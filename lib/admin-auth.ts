import jwt from "jsonwebtoken";
import { NextRequest, NextResponse } from "next/server";

const JWT_SECRET = process.env.JWT_SECRET || "fallback_secret";

export function requireAdmin(request: NextRequest) {
  const token = request.cookies.get("admin_token")?.value;
  if (!token) {
    return { authorized: false as const, response: NextResponse.json({ message: "Administrator authentication required." }, { status: 401 }) };
  }

  try {
    const payload = jwt.verify(token, JWT_SECRET);
    if (typeof payload === "string" || payload.role !== "admin") {
      return { authorized: false as const, response: NextResponse.json({ message: "Administrator access denied." }, { status: 403 }) };
    }
    return { authorized: true as const, payload };
  } catch {
    return { authorized: false as const, response: NextResponse.json({ message: "Invalid or expired administrator session." }, { status: 401 }) };
  }
}
