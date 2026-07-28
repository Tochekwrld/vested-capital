import { cookies } from "next/headers";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "vested_capital_super_secret_jwt_key_2026_secure";

export interface AdminSession {
  username: string;
  role: "super" | "limited";
}

export async function getAdminSession(): Promise<AdminSession | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("vc_admin_session")?.value;
    if (!token) return null;
    return jwt.verify(token, JWT_SECRET) as AdminSession;
  } catch {
    return null;
  }
}
