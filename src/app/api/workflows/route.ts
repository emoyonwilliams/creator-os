import { NextResponse } from "next/server";
import prisma from "@/lib/db";

export async function GET() {
  try {
    const list = await prisma.agent.findMany({
      orderBy: { createdAt: "desc" }
    });

    const formatted = list.map(item => ({
      ...item,
      steps: item.steps,
      inputs: item.inputs,
      pricePerRun: Number(item.pricePerRun),
      creatorName: item.creatorAddress
    }));

    return NextResponse.json({ workflows: formatted });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Failed to load agents" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { id, name, description, category, pricePerRun, steps, inputs, isPublic, creatorName } = body;

    if (!id || !name || !steps) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    // Generate simulated smart wallet address (ERC-4337 safe proxy clone)
    const simulatedSafe = "0x" + Math.random().toString(16).slice(2).padEnd(40, "0");

    const record = await prisma.agent.create({
      data: {
        id,
        name,
        description: description || "",
        category: category || "Custom",
        pricePerRun: parseFloat(pricePerRun) || 0.08,
        steps: steps,
        inputs: inputs || [],
        isPublic: isPublic !== false,
        creatorAddress: creatorName || "0xAnonymous",
        safeAddress: simulatedSafe
      }
    });

    return NextResponse.json({
      agent: {
        ...record,
        steps: record.steps,
        inputs: record.inputs,
        pricePerRun: Number(record.pricePerRun),
        creatorName: record.creatorAddress
      }
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Failed to deploy agent" }, { status: 500 });
  }
}
