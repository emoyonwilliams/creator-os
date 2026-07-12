import { NextResponse } from "next/server";
import prisma from "@/lib/db";
import { signSessionToken } from "@/lib/auth";
import { cookies } from "next/headers";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code");
  const error = searchParams.get("error");

  if (error || !code) {
    return NextResponse.redirect(
      new URL(`/login?error=${encodeURIComponent(error || "No code provided")}`, request.url)
    );
  }

  try {
    const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
    const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
    const redirectUri = `${new URL(request.url).origin}/api/auth/callback`;

    // Exchange authorization code for tokens
    const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        code,
        client_id: clientId || "",
        client_secret: clientSecret || "",
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
      }),
    });

    if (!tokenResponse.ok) {
      const errText = await tokenResponse.text();
      console.error("Token exchange failed:", errText);
      return NextResponse.redirect(
        new URL(`/login?error=${encodeURIComponent("Failed to exchange OAuth token")}`, request.url)
      );
    }

    const tokens = await tokenResponse.json();
    const accessToken = tokens.access_token;

    // Fetch user profile info
    const profileResponse = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    if (!profileResponse.ok) {
      console.error("Failed to fetch Google profile");
      return NextResponse.redirect(
        new URL(`/login?error=${encodeURIComponent("Failed to fetch user profile")}`, request.url)
      );
    }

    const profile = await profileResponse.json();
    const email = profile.email;
    const displayName = profile.name || email.split("@")[0].toUpperCase();

    if (!email) {
      return NextResponse.redirect(
        new URL(`/login?error=${encodeURIComponent("No email returned from Google")}`, request.url)
      );
    }

    // Generate deterministic wallet address matching mock google format
    const walletAddress = "0x" + Array.from(email).map((c: any) => c.charCodeAt(0).toString(16)).join("").slice(0, 40).padEnd(40, "e");

    // Save to database
    await prisma.user.upsert({
      where: { email },
      update: { displayName },
      create: {
        email,
        displayName,
        walletAddress,
      },
    });

    // Create session token and set cookie
    const sessionToken = await signSessionToken({
      email,
      walletAddress,
      displayName,
    });

    const cookieStore = await cookies();
    cookieStore.set("creator_os_session", sessionToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 7 * 24 * 60 * 60, // 7 days
    });

    // Redirect to login page with success parameters
    const successUrl = new URL("/login", request.url);
    successUrl.searchParams.set("oauth_success", "true");
    successUrl.searchParams.set("email", email);
    successUrl.searchParams.set("displayName", displayName);
    successUrl.searchParams.set("address", walletAddress);

    return NextResponse.redirect(successUrl);
  } catch (err: any) {
    console.error("Google OAuth Callback Error:", err);
    return NextResponse.redirect(
      new URL(`/login?error=${encodeURIComponent(err.message || "Internal server error")}`, request.url)
    );
  }
}
