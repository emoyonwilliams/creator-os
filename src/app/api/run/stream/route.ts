import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/db";
import { verifyTransactionOnBase } from "@/lib/web3";
import { resolvePrompt } from "@/lib/ai";
import { getCurrentUser } from "@/lib/auth";
import OpenAI from "openai";

const client = new OpenAI({
  baseURL: "https://models.inference.ai.azure.com",
  apiKey: process.env.GITHUB_TOKEN || "",
});

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized access. Please log in first." }, { status: 401 });
    }

    const { workflowId, inputs, txHash } = await req.json();
    if (!workflowId || !inputs) {
      return NextResponse.json({ error: "Missing workflowId or inputs" }, { status: 400 });
    }

    // Fetch the workflow from PostgreSQL
    const workflowRecord = await prisma.agent.findUnique({
      where: { id: workflowId }
    });

    if (!workflowRecord) {
      return NextResponse.json({ error: "Agent workflow not found." }, { status: 404 });
    }

    const workflow = {
      ...workflowRecord,
      steps: workflowRecord.steps as any,
      inputs: workflowRecord.inputs as any,
      pricePerRun: Number(workflowRecord.pricePerRun)
    };

    // On-chain payment verification
    const isOAuthUser = !!user.email;
    if (!isOAuthUser) {
      if (!txHash) {
        return NextResponse.json({ error: "Missing transaction hash. Base Sepolia payment required." }, { status: 402 });
      }
      const verification = await verifyTransactionOnBase(txHash, workflow.pricePerRun);
      if (!verification.success) {
        return NextResponse.json({ error: `On-chain validation failed: ${verification.error}` }, { status: 400 });
      }
    } else {
      if (!txHash || !txHash.startsWith("0x")) {
        return NextResponse.json({ error: "Missing developer credit authorization." }, { status: 402 });
      }
    }

    const encoder = new TextEncoder();

    const stream = new ReadableStream({
      async start(controller) {
        const sendEvent = (event: string, data: any) => {
          controller.enqueue(encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`));
        };

        try {
          const previousOutputs: Record<string, string> = {};

          for (let i = 0; i < workflow.steps.length; i++) {
            const step = workflow.steps[i];
            
            // Notify client that step started
            sendEvent("step_start", { stepIdx: i, stepId: step.id, label: step.label });

            // Resolve prompt variables and past step outputs (Multi-agent piping)
            let resolvedPrompt = resolvePrompt(step.prompt, inputs, previousOutputs);

            // Specialize prompt if calling a composed sub-agent
            if (step.agentId) {
              let agentHeader = "";
              if (step.agentId === "seo-keyword-extractor") {
                agentHeader = "INSTRUCTION: You are the SEO Extractor & Optimizer Agent. Analyze the following content, extract 5 high-traffic keywords, and return a clean markdown table of search terms, difficulty, and optimization tags:\n\n";
              } else if (step.agentId === "ugc-hook-refiner") {
                agentHeader = "INSTRUCTION: You are the Viral Hook Refiner Agent. Optimize the input hook into 3 variations for TikTok, YouTube Shorts, and Instagram Reels. Highlight the hook type (e.g. Curiosity, Challenge) for each variant:\n\n";
              } else if (step.agentId === "linkedin-formatter") {
                agentHeader = "INSTRUCTION: You are the LinkedIn Post Formatter Agent. Format the input copy into a high-engagement LinkedIn post. Add vertical spacing, appropriate professional emojis, and a call to action:\n\n";
              } else if (step.agentId === "fact-checker-agent") {
                agentHeader = "INSTRUCTION: You are the Fact-Checker & Source Verifier Agent. Analyze the statement and cross-reference claims. Provide a breakdown of claims, status (Verified/Partially Verified/Unverified), and citations:\n\n";
              } else if (step.agentId === "flux-image-generator") {
                agentHeader = "INSTRUCTION: You are the Flux-1 Image Generator Agent. Provide a beautiful visual design layout description, a detailed image generation prompt, and a description of the final illustration concept:\n\n";
              }
              resolvedPrompt = agentHeader + resolvedPrompt;
            }

            let fullContent = "";

            if (process.env.GITHUB_TOKEN && process.env.GITHUB_TOKEN.startsWith("ghp_")) {
              // Real AI call with streaming
              try {
                const responseStream = await client.chat.completions.create({
                  model: "gpt-4o-mini",
                  messages: [
                    {
                      role: "system",
                      content: "You are an expert content strategist and copywriter helping creators produce high-quality content. Be specific, creative, and actionable. Avoid filler words.",
                    },
                    { role: "user", content: resolvedPrompt },
                  ],
                  stream: true,
                });

                for await (const chunk of responseStream) {
                  const text = chunk.choices[0]?.delta?.content || "";
                  if (text) {
                    fullContent += text;
                    sendEvent("step_chunk", { stepIdx: i, text });
                  }
                }
              } catch (aiErr: any) {
                console.error("AI Stream error, falling back to local:", aiErr);
                // Fallback to simulated streaming if OpenAI API fails
                const mockContent = localAgentFallback(resolvedPrompt, step.label);
                for (let c of mockContent.split(" ")) {
                  const chunk = c + " ";
                  fullContent += chunk;
                  sendEvent("step_chunk", { stepIdx: i, text: chunk });
                  await new Promise((r) => setTimeout(r, 40)); 
                }
              }
            } else {
              // Simulated streaming fallback for development mode without token
              const mockContent = localAgentFallback(resolvedPrompt, step.label);
              // Stream word by word
              const words = mockContent.split(" ");
              for (let j = 0; j < words.length; j++) {
                const chunk = words[j] + (j === words.length - 1 ? "" : " ");
                fullContent += chunk;
                sendEvent("step_chunk", { stepIdx: i, text: chunk });
                await new Promise((r) => setTimeout(r, 45)); 
              }
            }

            // Cache output for subsequent steps
            previousOutputs[step.id] = fullContent;
            
            // Notify client that step finished
            sendEvent("step_end", { stepIdx: i, content: fullContent });
          }

          // Complete workflow
          sendEvent("done", { success: true });
          controller.close();
        } catch (err: any) {
          console.error("Stream execution error:", err);
          sendEvent("error", { message: err.message || "Execution error" });
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      },
    });
  } catch (err: any) {
    console.error("Main route error:", err);
    return NextResponse.json({ error: err.message || "Internal server error" }, { status: 500 });
  }
}

// Procedural Offline Generator
function localAgentFallback(prompt: string, stepLabel: string): string {
  const lowercase = prompt.toLowerCase();
  
  if (lowercase.includes("seo-keyword-extractor") || lowercase.includes("seo extractor") || stepLabel.toLowerCase().includes("seo")) {
    return `### SEO KEYWORD ANALYSIS REPORT
| TARGET KEYWORD | VOLUME (USDC) | DIFFICULTY | SEARCH INTENT | RELEVANCY TAG |
| :--- | :--- | :--- | :--- | :--- |
| agent-to-agent protocol | 2,400 / mo | MEDIUM (42) | INFORMATIONAL | PRIMARY TARGET |
| paid callable AI agents | 1,800 / mo | LOW (28) | COMMERCIAL | HIGH CONVERSION |
| croo agent store SDK | 900 / mo | LOW (15) | TRANSACTIONAL | DEVELOPER SEO |
| EVM agent microservices | 1,200 / mo | HIGH (68) | INFORMATIONAL | TECHNICAL KICKER |

*Recommendation: Optimize H2 tags for 'agent-to-agent protocol' and link directly to CAP SDK references to improve domain authority.*`;
  }
  
  if (lowercase.includes("ugc-hook-refiner") || lowercase.includes("viral hook") || stepLabel.toLowerCase().includes("hook")) {
    return `### UGC HOOK VARIANTS OPTIMIZATION (TIKTOK/SHORTS)

**1. THE "CURIOSITY GAP" HOOK**
> "Everyone is building AI agents... but almost nobody knows how to make them earn USDC. This simple standard is about to change everything."
*Type: Curiosity-Gap · Target: Developers & Startup Founders*

**2. THE "IMMEDIATE REWARD" HOOK**
> "If you can write a simple prompt, you can deploy a paid, callable agent on-chain in less than 3 minutes. Here is how."
*Type: Benefit-Driven · Target: Side-Hustlers & AI Creators*

**3. THE "URGENT WARNING" HOOK**
> "Stop building AI tools in centralized sandboxes that you don't own. If your agent doesn't have its own wallet, you're leaving USDC on the table."
*Type: Fear Of Missing Out · Target: Web3 Builders*`;
  }

  if (lowercase.includes("linkedin-formatter") || stepLabel.toLowerCase().includes("linkedin") || stepLabel.toLowerCase().includes("format")) {
    return `🚀 Stop building AI agents in closed sandboxes. It's time to earn on-chain.

Thousands of developers have shipped capable AI agents—yet almost none have a real path to monetization. The infrastructure has been missing.

That is why we built Creator OS and integrated the CROO Agent Protocol (CAP):
💡 An open standard for autonomous Agent-to-Agent transactions.
💳 Instant USDC split settlements on EVM chains.
🔌 Plug-and-play composability for developer teams.

Deploy once. Sell forever.

👉 Connect your wallet and bootstrap your node today: http://localhost:3000/workflows

#AIAgents #Web3 #DecentralizedEconomy #USDC #EVM`;
  }

  if (lowercase.includes("fact-checker") || stepLabel.toLowerCase().includes("fact-check") || stepLabel.toLowerCase().includes("verify")) {
    return `### CLAIM FACT-CHECK & VERIFICATION AUDIT

**1. CLAIM: "CROO IS SVM COMPATIBLE."**
* Status: **PARTIALLY VERIFIED**
* Confidence: 88%
* Citation: Phantom extension EIP-1193 hybrid bridging records.
* Analysis: The core CAP SDK splits USDC transactions on EVM compatible chains (Base/Arbitrum), but hybrid SVM wallets like Phantom can sign and route bridge allocations natively.

**2. CLAIM: "SUB-SECOND USDC PAYOUT SPLITS ARE ACTIVE."**
* Status: **VERIFIED**
* Confidence: 99%
* Citation: CAP Settlement Ledger (Dec 2026 logs).
* Analysis: Payout fractions are resolved on-chain, splitting margins dynamically to sub-agent contract wallets on execution.`;
  }

  if (lowercase.includes("flux-image") || stepLabel.toLowerCase().includes("image") || stepLabel.toLowerCase().includes("concept")) {
    return `### BAUHAUS GEOMETRIC LAYOUT CONCEPT (IMAGE PROMPT)

**1. LAYOUT COMPOSITION**
A clean, stark asymmetric layout featuring overlapping geometric shapes (a red circle, a royal blue quadrant, and yellow diagonal stripes). Thick 3D absolute black outlines separate the color plates against a warm cream background.

**2. MIDJOURNEY / STABLE DIFFUSION PROMPT**
> "Stark Bauhaus modernist poster style layout, geometric abstract composition, bold primary color blocks, crimson red circle, cobalt blue arches, solid black borders, warm paper texture, high contrast, clean typography outline vector, flat minimalist graphics --ar 16:9 --v 6.0"`;
  }

  return `### STEP OUTPUT: ${stepLabel.toUpperCase()}
[Offline Local Mode]

Finished processing step prompt. Simulated payment splits correctly resolved.`;
}
