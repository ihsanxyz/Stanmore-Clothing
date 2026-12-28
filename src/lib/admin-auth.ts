import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";

export async function requireAdmin() {
  if (!process.env.DATABASE_URL) {
    return {
      error: NextResponse.json(
        { error: "Database belum dikonfigurasi" },
        { status: 503 }
      ),
      session: null,
    };
  }

  const session = await auth();
  if (!session?.user) {
    return {
      error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
      session: null,
    };
  }

  const role = (session.user as { role?: string }).role;
  if (role !== "ADMIN") {
    return {
      error: NextResponse.json({ error: "Forbidden" }, { status: 403 }),
      session: null,
    };
  }

  return { error: null, session };
}
