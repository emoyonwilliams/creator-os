import { NextResponse } from "next/server";
import prisma from "@/lib/db";
import { signSessionToken } from "@/lib/auth";
import { cookies } from "next/headers";

export async function POST(request: Request) {
  try {
    const { email, code } = await request.json();

    if (!email || !code) {
      return NextResponse.json({ error: "Email and code are required" }, { status: 400 });
    }

    const emailKey = email.trim().toLowerCase();

    // Query DB for the OTP
    const stored = await prisma.otp.findUnique({
      where: { email: emailKey },
    });

    if (!stored) {
      return NextResponse.json({ error: "No verification code found for this email" }, { status: 400 });
    }

    if (new Date() > stored.expiresAt) {
      await prisma.otp.delete({ where: { email: emailKey } }).catch(() => {});
      return NextResponse.json({ error: "Verification code has expired" }, { status: 400 });
    }

    if (stored.code !== code.trim()) {
      return NextResponse.json({ error: "Invalid verification code" }, { status: 400 });
    }

    // Code is valid! Delete it from the DB
    await prisma.otp.delete({ where: { email: emailKey } }).catch(() => {});

    // Generate deterministic wallet address matching mock email format
    const walletAddress = "0x" + Array.from(emailKey).map((c: any) => c.charCodeAt(0).toString(16)).join("").slice(0, 40).padEnd(40, "f");
    const displayName = emailKey.split("@")[0].toUpperCase();

    // Save/update user in DB
    const user = await prisma.user.upsert({
      where: { email: emailKey },
      update: { displayName },
      create: {
        email: emailKey,
        displayName,
        walletAddress,
      },
    });

    // Create session token and set cookie
    const sessionToken = await signSessionToken({
      email: user.email!,
      walletAddress: user.walletAddress,
      displayName: user.displayName!,
    });

    const cookieStore = await cookies();
    cookieStore.set("creator_os_session", sessionToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 7 * 24 * 60 * 60, // 7 days
    });

    return NextResponse.json({
      success: true,
      user: {
        email: user.email,
        walletAddress: user.walletAddress,
        displayName: user.displayName,
      },
    });
  } catch (err: any) {
    console.error("Verify OTP error:", err);
    return NextResponse.json({ error: err.message || "Internal server error" }, { status: 500 });
  }
}
