import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import prisma from "@/lib/db";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const code = searchParams.get("code");
    const error = searchParams.get("error");

    if (error) {
      console.error("Twitter OAuth callback error parameter:", error);
      return NextResponse.redirect(new URL("/dashboard?error=twitter_denied", request.url));
    }

    if (!code) {
      return NextResponse.json({ error: "Missing authorization code" }, { status: 400 });
    }

    const sessionUser = await getCurrentUser();
    if (!sessionUser) {
      return NextResponse.json({ error: "Session expired. Please log in first." }, { status: 401 });
    }

    const clientId = process.env.NEXT_PUBLIC_TWITTER_CLIENT_ID;
    const clientSecret = process.env.TWITTER_CLIENT_SECRET;
    const redirectUri = process.env.NEXT_PUBLIC_TWITTER_REDIRECT_URI;

    if (!clientId || !clientSecret || !redirectUri) {
      return NextResponse.json({ error: "Missing Twitter OAuth environment keys" }, { status: 500 });
    }

    // Exchange authorization code for OAuth 2.0 access token
    const tokenUrl = "https://api.twitter.com/2/oauth2/token";
    const authHeader = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");

    const tokenResponse = await fetch(tokenUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        "Authorization": `Basic ${authHeader}`,
      },
      body: new URLSearchParams({
        code,
        grant_type: "authorization_code",
        redirect_uri: redirectUri,
        code_verifier: "challenge",
      }),
    });

    if (!tokenResponse.ok) {
      const errText = await tokenResponse.text();
      console.error("Twitter Token Exchange failed:", errText);
      return NextResponse.redirect(new URL("/dashboard?error=token_exchange_failed", request.url));
    }

    const tokenData = await tokenResponse.json();
    const accessToken = tokenData.access_token;

    if (!accessToken) {
      return NextResponse.redirect(new URL("/dashboard?error=access_token_missing", request.url));
    }

    // Save Twitter access token to the database for this user
    await prisma.user.update({
      where: { walletAddress: sessionUser.walletAddress },
      data: { twitterAccessToken: accessToken },
    });

    // Redirect to dashboard with success message
    return NextResponse.redirect(new URL("/dashboard?connected=twitter", request.url));
  } catch (err: any) {
    console.error("Twitter OAuth Exception:", err);
    return NextResponse.redirect(new URL("/dashboard?error=unexpected_error", request.url));
  }
}
