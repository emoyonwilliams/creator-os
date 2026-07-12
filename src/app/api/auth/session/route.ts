import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import prisma from "@/lib/db";

export async function GET() {
  try {
    const sessionUser = await getCurrentUser();
    if (!sessionUser) {
      return NextResponse.json({ authenticated: false }, { status: 200 });
    }

    const user = await prisma.user.findUnique({
      where: { walletAddress: sessionUser.walletAddress }
    });

    if (!user) {
      return NextResponse.json({ authenticated: true, user: sessionUser }, { status: 200 });
    }

    return NextResponse.json({
      authenticated: true,
      user: {
        ...sessionUser,
        hasTwitter: !!user.twitterAccessToken
      }
    }, { status: 200 });
  } catch (err: any) {
    console.error("Session check API error:", err);
    return NextResponse.json({ authenticated: false, error: err.message }, { status: 500 });
  }
}
