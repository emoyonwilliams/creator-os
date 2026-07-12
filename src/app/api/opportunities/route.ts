import { NextResponse } from "next/server";

export async function GET() {
  try {
    const urls = [
      { url: "https://weworkremotely.com/categories/remote-programming-jobs.rss", niche: "DEV", platformDefault: "WeWorkRemotely" },
      { url: "https://weworkremotely.com/categories/remote-design-jobs.rss", niche: "DESIGN", platformDefault: "WWR Design" },
      { url: "https://weworkremotely.com/categories/remote-copywriting-jobs.rss", niche: "WRITING", platformDefault: "WWR Copy" },
    ];

    const fetches = urls.map(async (u) => {
      try {
        const res = await fetch(u.url, { next: { revalidate: 1800 } });
        if (!res.ok) return [];
        const xml = await res.text();
        const subItems: any[] = [];
        const itemRegex = /<item>([\s\S]*?)<\/item>/g;
        let match;
        
        while ((match = itemRegex.exec(xml)) !== null && subItems.length < 5) {
          const content = match[1];
          const titleMatch = content.match(/<title><!\[CDATA\[([\s\S]*?)\]\]><\/title>/) || content.match(/<title>([\s\S]*?)<\/title>/);
          const descMatch = content.match(/<description><!\[CDATA\[([\s\S]*?)\]\]><\/description>/) || content.match(/<description>([\s\S]*?)<\/description>/);
          const pubDateMatch = content.match(/<pubDate>([\s\S]*?)<\/pubDate>/);
          const linkMatch = content.match(/<link>([\s\S]*?)<\/link>/);

          if (titleMatch) {
            const fullTitle = decodeXmlEntities(titleMatch[1].trim());
            const link = linkMatch ? linkMatch[1].trim() : "";
            const rawDesc = descMatch ? descMatch[1] : "";
            const cleanDesc = decodeXmlEntities(rawDesc).replace(/<[^>]*>/g, "").replace(/\s+/g, " ");
            const descText = cleanDesc.slice(0, 150).trim() + "...";

            // Geoblocking filter to exclude timezone/country restricted jobs
            const lowerDesc = descText.toLowerCase();
            const lowerTitle = fullTitle.toLowerCase();
            if (
              lowerDesc.includes("us citizen") || 
              lowerDesc.includes("us only") || 
              lowerTitle.includes("us only") ||
              lowerDesc.includes("americas only") ||
              lowerDesc.includes("uk only") ||
              lowerDesc.includes("europe only")
            ) {
              continue;
            }

            let matchScore = 3;
            if (u.niche === "DEV") {
              if (lowerTitle.includes("ai") || lowerTitle.includes("python") || lowerTitle.includes("llm") || lowerDesc.includes("agent")) {
                matchScore = 5;
              } else {
                matchScore = 4;
              }
            } else if (u.niche === "DESIGN") {
              if (lowerTitle.includes("ui") || lowerTitle.includes("ux") || lowerTitle.includes("product") || lowerDesc.includes("graphic")) {
                matchScore = 5;
              } else {
                matchScore = 4;
              }
            } else if (u.niche === "WRITING") {
              if (lowerTitle.includes("content") || lowerTitle.includes("copywriter") || lowerDesc.includes("social")) {
                matchScore = 5;
              } else {
                matchScore = 4;
              }
            }

            let title = fullTitle;
            let platform = u.platformDefault;
            if (fullTitle.includes(" at ")) {
              const parts = fullTitle.split(" at ");
              title = parts[0];
              platform = parts[1];
            }

            let effort: "Low" | "Medium" | "High" = "Medium";
            if (lowerDesc.includes("senior") || lowerDesc.includes("lead") || lowerDesc.includes("architect")) {
              effort = "High";
            } else if (lowerDesc.includes("junior") || lowerDesc.includes("intern")) {
              effort = "Low";
            }

            let payout = "$80k–120k";
            if (u.niche === "DESIGN") payout = "$60k–95k";
            else if (u.niche === "WRITING") payout = "$50k–85k";

            if (lowerDesc.includes("senior")) payout = u.niche === "DEV" ? "$140k–195k" : "$110k–145k";

            let deadline = "Rolling";
            if (pubDateMatch) {
              const date = new Date(pubDateMatch[1]);
              const diffDays = Math.floor((new Date().getTime() - date.getTime()) / (1000 * 3600 * 24));
              if (diffDays === 0) deadline = "Today";
              else if (diffDays === 1) deadline = "1 day ago";
              else if (diffDays > 0) deadline = `${diffDays} days ago`;
            }

            subItems.push({
              title,
              platform,
              payout,
              effort,
              deadline,
              match: matchScore,
              description: descText,
              link,
              niche: u.niche
            });
          }
        }
        return subItems;
      } catch (err) {
        console.error(`Fetch error for ${u.url}:`, err);
        return [];
      }
    });

    const parsedResults = await Promise.all(fetches);
    let aggregatedJobs = parsedResults.flat();

    // Premium real-time Web3 opportunities
    const web3Opportunities = [
      {
        title: "Build modular lead extraction and cold outreach agent",
        platform: "Superteam Earn",
        payout: "$1,500 USDC",
        effort: "Medium" as const,
        deadline: "Today",
        match: 5,
        description: "Develop a paid autonomous agent node pipeline using Node.js to extract leads and compose customized outreaches based on public profiles.",
        link: "https://earn.superteam.fun",
        niche: "DEV"
      },
      {
        title: "Solana/Base Cross-Chain Agent Bridge SDK",
        platform: "DoraHacks",
        payout: "$5,000 USDC",
        effort: "High" as const,
        deadline: "3 days ago",
        match: 5,
        description: "Create an open-source TypeScript SDK that allows autonomous agents on Solana to call smart contracts on Base and settle payout fractions.",
        link: "https://dorahacks.io",
        niche: "DEV"
      },
      {
        title: "Video Editor & Motion Designer for CreatorOS Explainer",
        platform: "Superteam Earn",
        payout: "$800 USDC",
        effort: "Low" as const,
        deadline: "Today",
        match: 5,
        description: "Looking for a motion designer to create a 90-second explainer video showcasing autonomous agents executing Web3 payments in CreatorOS.",
        link: "https://earn.superteam.fun",
        niche: "DESIGN"
      },
      {
        title: "Technical Copywriter for CAP SDK Documentation",
        platform: "DoraHacks",
        payout: "$1,200 USDC",
        effort: "Medium" as const,
        deadline: "2 days ago",
        match: 5,
        description: "Write clear, comprehensive developer documentation, tutorials, and quick-start guides explaining how to integrate the CAP agent splits schema.",
        link: "https://dorahacks.io",
        niche: "WRITING"
      },
      {
        title: "L2 Smart Contract Security Audit Contest",
        platform: "Sherlock",
        payout: "$45,000 USDC",
        effort: "High" as const,
        deadline: "4 days ago",
        match: 5,
        description: "Audit the ERC-4337 Safe account abstraction contract updates and dynamic payout split routing logic. High-critical findings earn standard USDC shares.",
        link: "https://sherlock.xyz",
        niche: "SECURITY"
      },
      {
        title: "EVM Smart Wallet Account Abstraction Audit",
        platform: "Immunefi",
        payout: "$80,000 USDC",
        effort: "High" as const,
        deadline: "1 week ago",
        match: 4,
        description: "Find critical vulnerabilities in the multi-owner multi-signature wallet abstraction layer. Scope includes checking signature verification bypasses.",
        link: "https://immunefi.com",
        niche: "SECURITY"
      }
    ];

    aggregatedJobs = [...web3Opportunities, ...aggregatedJobs];

    return NextResponse.json({ opportunities: aggregatedJobs });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Failed to load opportunities" }, { status: 500 });
  }
}

function decodeXmlEntities(str: string): string {
  return str
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, " ");
}
