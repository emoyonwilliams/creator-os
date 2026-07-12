import { NextResponse } from "next/server";
import { cookies } from "next/headers";

export async function POST() {
  try {
    const cookieStore = await cookies();
    cookieStore.set("creator_os_session", "", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 0, // Immediately delete the cookie
    });
    return NextResponse.json({ success: true }, { status: 200 });
  } catch (err: any) {
    console.error("Logout API error:", err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
