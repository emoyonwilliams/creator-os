import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import prisma from "@/lib/db";

export async function POST(request: Request) {
  try {
    const sessionUser = await getCurrentUser();
    if (!sessionUser) {
      return NextResponse.json({ error: "Unauthorized access. Please log in first." }, { status: 401 });
    }

    const { platform, content } = await request.json();

    if (!platform || !content) {
      return NextResponse.json({ error: "Platform and content are required" }, { status: 400 });
    }

    console.log(`[Social Publisher] User ${sessionUser.email || sessionUser.walletAddress} is publishing to ${platform}:`);

    // Fetch user from PostgreSQL database to retrieve the Twitter OAuth token
    const user = await prisma.user.findUnique({
      where: { walletAddress: sessionUser.walletAddress }
    });

    const isTwitter = platform.toLowerCase() === "twitter" || platform.toLowerCase() === "x";

    if (isTwitter && user?.twitterAccessToken) {
      // Call live X (Twitter) API v2 Tweets endpoint
      const tweetResponse = await fetch("https://api.twitter.com/2/tweets", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${user.twitterAccessToken}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ text: content })
      });

      if (tweetResponse.ok) {
        return NextResponse.json({
          success: true,
          message: `Successfully posted live to X (Twitter)!`
        }, { status: 200 });
      } else {
        const errText = await tweetResponse.text();
        console.error("Twitter live API failed:", errText);
        return NextResponse.json({
          error: `X API rejected the post: ${errText || "Unauthorized token"}`
        }, { status: 400 });
      }
    }

    // Default simulated mode fallback if no OAuth link is active
    await new Promise((r) => setTimeout(r, 1200));
    return NextResponse.json({
      success: true,
      message: `Successfully posted to ${platform.toUpperCase()}! (Developer simulated mode)`
    }, { status: 200 });

  } catch (err: any) {
    console.error("Publishing API error:", err);
    return NextResponse.json({ error: err.message || "Internal server error" }, { status: 500 });
  }
}
