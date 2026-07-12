import { NextResponse } from "next/server";
import prisma from "@/lib/db";

export async function GET() {
  try {
    const list = await prisma.executionRun.findMany({
      orderBy: { createdAt: "desc" }
    });

    const formatted = list.map(item => ({
      ...item,
      inputs: item.inputs,
      outputs: item.outputs,
      paidAmount: Number(item.paidAmount)
    }));

    return NextResponse.json({ runs: formatted });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Failed to load runs" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { id, workflowId, inputs, outputs, paidAmount, txHash, callerAddress } = body;

    if (!id || !workflowId || !outputs) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const record = await prisma.executionRun.create({
      data: {
        id,
        workflowId,
        inputs: inputs || {},
        outputs: outputs,
        paidAmount: parseFloat(paidAmount) || 0,
        txHash: txHash || "0x",
        callerAddress: callerAddress || "0xAnonymous"
      }
    });

    // Increment agent's execution run count
    await prisma.agent.updateMany({
      where: { id: workflowId },
      data: {
        runCount: { increment: 1 }
      }
    });

    return NextResponse.json({
      run: {
        ...record,
        inputs: record.inputs,
        outputs: record.outputs,
        paidAmount: Number(record.paidAmount)
      }
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Failed to save execution" }, { status: 500 });
  }
}
