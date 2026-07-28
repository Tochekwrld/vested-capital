import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "vested_capital_super_secret_jwt_key_2026_secure";

const ADMINS: Record<string, { password: string; role: "super" | "limited" }> = {
  vested_admin: { password: "VestedCapital2026!", role: "super" },
  vested_second: { password: "VestedSecond2026!", role: "limited" },
};

const attempts: Record<string, { count: number; lockedUntil: number }> = {};

export async function POST(req: NextRequest) {
  const { username, password } = await req.json();

  // Check lockout
  const att = attempts[username];
  if (att && att.lockedUntil > Date.now()) {
    const remaining = Math.ceil((att.lockedUntil - Date.now()) / 1000 / 60);
    return NextResponse.json({ error: `Locked out. Try again in ${remaining} minute(s).` }, { status: 429 });
  }

  const admin = ADMINS[username];
  if (!admin || admin.password !== password) {
    if (!attempts[username]) attempts[username] = { count: 0, lockedUntil: 0 };
    attempts[username].count++;
    if (attempts[username].count >= 5) {
      attempts[username].lockedUntil = Date.now() + 5 * 60 * 1000;
      attempts[username].count = 0;
      return NextResponse.json({ error: "Too many attempts. Locked for 5 minutes." }, { status: 429 });
    }
    return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
  }

  if (attempts[username]) attempts[username] = { count: 0, lockedUntil: 0 };

  const token = jwt.sign({ username, role: admin.role }, JWT_SECRET, { expiresIn: "8h" });
  const cookieStore = await cookies();
  cookieStore.set("vc_admin_session", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 8,
    path: "/",
  });

  return NextResponse.json({ success: true, role: admin.role, username });
}

export async function DELETE() {
  const cookieStore = await cookies();
  cookieStore.delete("vc_admin_session");
  return NextResponse.json({ success: true });
}
