import { NextResponse } from "next/server";
import prisma from "@/lib/db";

// In-memory rate limiting store
const globalAny = global as any;
if (!globalAny.rateLimitStore) {
  globalAny.rateLimitStore = new Map<string, { tokens: number; lastRefill: number }>();
}
const rateLimitStore = globalAny.rateLimitStore;

function isRateLimited(ip: string, limit = 5, windowMs = 60 * 1000): boolean {
  const now = Date.now();
  const client = rateLimitStore.get(ip) || { tokens: limit, lastRefill: now };

  // Refill tokens based on time passed
  const timePassed = now - client.lastRefill;
  const refilledTokens = Math.min(limit, client.tokens + (timePassed / windowMs) * limit);

  if (refilledTokens < 1) {
    rateLimitStore.set(ip, { tokens: refilledTokens, lastRefill: client.lastRefill });
    return true; // Rate limited
  }

  rateLimitStore.set(ip, { tokens: refilledTokens - 1, lastRefill: now });
  return false;
}

export async function POST(request: Request) {
  try {
    // Extract IP address
    const ip = request.headers.get("x-forwarded-for") || request.headers.get("x-real-ip") || "127.0.0.1";

    // Enforce rate limiting
    if (isRateLimited(ip, 5, 60 * 1000)) {
      return NextResponse.json({ error: "Too many requests. Please try again in a minute." }, { status: 429 });
    }

    const { email } = await request.json();
    const emailKey = email?.trim().toLowerCase();

    if (!emailKey || !emailKey.includes("@")) {
      return NextResponse.json({ error: "Invalid email address" }, { status: 400 });
    }

    // Generate a 6-digit OTP
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes expiry

    // Save/update the OTP in the database
    await prisma.otp.upsert({
      where: { email: emailKey },
      update: {
        code,
        expiresAt,
      },
      create: {
        email: emailKey,
        code,
        expiresAt,
      },
    });

    const resendApiKey = process.env.RESEND_API_KEY;
    if (!resendApiKey) {
      console.error("Missing RESEND_API_KEY env variable");
      return NextResponse.json({ error: "Email service not configured" }, { status: 500 });
    }

    // Call Resend API
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: "CreatorOS <onboarding@resend.dev>",
        to: emailKey,
        subject: "Your CreatorOS Verification Code",
        html: `
          <div style="font-family: sans-serif; padding: 24px; max-width: 480px; margin: 0 auto; border: 2px solid #000000; box-shadow: 4px 4px 0px #000000;">
            <h2 style="font-size: 20px; font-weight: 900; text-transform: uppercase; margin-bottom: 16px;">CreatorOS Authentication</h2>
            <p style="font-size: 14px; line-height: 1.5; color: #333;">Use the following code to sign in to your developer account. This code is valid for 10 minutes.</p>
            <div style="font-family: monospace; font-size: 32px; font-weight: 900; background: #f0f0f0; padding: 16px; text-align: center; border: 2px solid #000000; letter-spacing: 4px; margin: 24px 0;">
              ${code}
            </div>
            <p style="font-size: 11px; color: #666; margin-top: 24px;">If you did not request this code, you can safely ignore this email.</p>
          </div>
        `,
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      console.error("Resend API failed:", errText);
      return NextResponse.json({ error: "Failed to send verification email" }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (err: any) {
    console.error("Send OTP error:", err);
    return NextResponse.json({ error: err.message || "Internal server error" }, { status: 500 });
  }
}
