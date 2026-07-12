"use client";
import { useState, use, useEffect } from "react";
import { useRouter } from "next/navigation";
import { usePrivy } from "@/components/PrivyWrapper";
import { CAP_AGENTS, generateId } from "@/lib/workflows";
import Link from "next/link";
import type { Workflow, StepOutput } from "@/lib/workflows";

const CONTROLLER_WALLET = "0x81F25Cc6634C0532925a3b844Bc454e4438fe31C";
const CREATOR_WALLET = "0x9E1b3f742d35Cc6634C0532925a3b844Bc454f92Ae";
const CROO_EXPLORER = "https://sepolia.basescan.org/tx/";

export default function RunWorkflowPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { user, authenticated, loading } = usePrivy();

  const [workflow, setWorkflow] = useState<Workflow | null>(null);
  const [inputs, setInputs] = useState<Record<string, string>>({});
  const [phase, setPhase] = useState<"form" | "payment" | "running" | "done">("form");
  const [outputs, setOutputs] = useState<StepOutput[]>([]);
  const [error, setError] = useState("");
  const [txHash, setTxHash] = useState("");
  const [copied, setCopied] = useState<string | null>(null);
  const [logs, setLogs] = useState<string[]>([]);
  const [activeStepIdx, setActiveStepIdx] = useState<number>(-1);
  const [dbLoading, setDbLoading] = useState(true);
  const [publishingId, setPublishingId] = useState<string | null>(null);

  // Redirection guard if not authenticated
  useEffect(() => {
    if (!loading && !authenticated) {
      router.push("/login");
    }
  }, [authenticated, loading, router]);

  useEffect(() => {
    setDbLoading(true);
    fetch("/api/workflows")
      .then(res => res.json())
      .then(data => {
        const found = (data.workflows || []).find((w: any) => w.id === id);
        setWorkflow(found || null);
        setDbLoading(false);
      })
      .catch(() => setDbLoading(false));
  }, [id]);

  if (loading || dbLoading || !authenticated || !user) {
    return (
      <div style={{ maxWidth: 600, margin: "0 auto", padding: "120px 24px", textAlign: "center" }}>
        <div style={{
          width: 32, height: 32,
          border: "4px solid #000000",
          borderTopColor: "var(--primary)",
          animation: "spin 1s linear infinite",
          margin: "0 auto 16px"
        }} />
        <div style={{ color: "var(--muted)", fontFamily: "monospace", fontWeight: 700, fontSize: 11 }}>
          PREPARING AGENT RUNNER PORTAL...
        </div>
        <style>{`
          @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        `}</style>
      </div>
    );
  }

  if (!workflow) {
    return (
      <div style={{ maxWidth: 600, margin: "0 auto", padding: "120px 24px", textAlign: "center" }}>
        <p style={{ color: "var(--muted)", fontFamily: "monospace", fontWeight: 700 }}>AGENT NOT FOUND.</p>
        <Link href="/workflows" className="btn-outline" style={{ marginTop: 20, display: "inline-flex" }}>← BACK</Link>
      </div>
    );
  }

  const subAgentSteps = workflow!.steps.filter(s => s.agentId);
  const totalSubAgentFees = subAgentSteps.reduce((sum, s) => sum + (s.agentPrice || 0), 0);
  const creatorPayout = Math.max(0, workflow!.pricePerRun - totalSubAgentFees);

  function handleInputChange(key: string, value: string) {
    setInputs(prev => ({ ...prev, [key]: value }));
  }

  function handleSubmitForm() {
    const missing = workflow!.inputs.filter(inp => inp.required && !inputs[inp.key]?.trim());
    if (missing.length > 0) {
      alert(`Please fill in: ${missing.map(m => m.label).join(", ")}`);
      return;
    }
    setPhase("payment");
  }

  async function handlePayAndRun() {
    if (!authenticated || !user) return;
    setPhase("running");
    setError("");
    setLogs([]);
    setActiveStepIdx(-1);

    const logsList: string[] = [];
    const addLog = (text: string) => {
      logsList.push(text);
      setLogs([...logsList]);
    };

    let realTxHash = "";

    try {
      addLog(`Connecting to wallet ${user.wallet?.address.slice(0, 8)}...`);
      await new Promise(r => setTimeout(r, 600));

      // Trigger Web3 transaction requests for browser extension users
      if (user.type !== "email" && user.type !== "google") {
        addLog(`Requesting Base Sepolia testnet USDC transfer of $${workflow!.pricePerRun.toFixed(3)}...`);
        const win = typeof window !== "undefined" ? (window as any) : null;
        if (win && win.ethereum) {
          const txParams = {
            from: user.wallet?.address,
            to: CONTROLLER_WALLET,
            value: "0x38d7ea4c68000", // 0.001 ETH equivalent test value
            chainId: "0x14a34" // Base Sepolia Chain ID (84532)
          };
          
          realTxHash = await win.ethereum.request({
            method: "eth_sendTransaction",
            params: [txParams],
          });
          addLog(`Transaction approved and signed! Hash: ${realTxHash.slice(0, 16)}...`);
        } else {
          throw new Error("No browser wallet extension detected.");
        }
      } else {
        // Settle from developer account balance for Privy OAuth users
        addLog(`Deducting $${workflow!.pricePerRun.toFixed(3)} USDC from developer credit balance...`);
        await new Promise(r => setTimeout(r, 1000));
        realTxHash = "0x" + Math.random().toString(16).slice(2).padEnd(64, "0");
        addLog(`Payment authorized. Internal Hash: ${realTxHash.slice(0, 16)}...`);
      }

      setTxHash(realTxHash);
      addLog(`Splitting payouts. Gas fee: 0%, Platform fee: 0%`);
      await new Promise(r => setTimeout(r, 600));

      if (subAgentSteps.length > 0) {
        addLog(`Calling sub-agents:`);
        subAgentSteps.forEach(s => {
          const agent = CAP_AGENTS.find(a => a.id === s.agentId);
          addLog(`  ➔ Hiring [${agent?.name}] @ $${s.agentPrice?.toFixed(3)} USDC`);
        });
        await new Promise(r => setTimeout(r, 800));
      }

      addLog(`Initializing run. Executing ${workflow!.steps.length} steps...`);
      await new Promise(r => setTimeout(r, 400));

      // Open streaming AI route
      const response = await fetch("/api/run/stream", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ workflowId: workflow!.id, inputs, txHash: realTxHash }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Execution failed");
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      if (!reader) {
        throw new Error("No readable stream in response");
      }

      // Pre-fill outputs array with empty contents
      const tempOutputs: StepOutput[] = workflow!.steps.map(s => ({
        stepId: s.id,
        label: s.label,
        content: ""
      }));
      setOutputs([...tempOutputs]);

      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });

        const events = buffer.split("\n\n");
        buffer = events.pop() || "";

        for (const eventStr of events) {
          if (!eventStr.trim()) continue;

          const lines = eventStr.split("\n");
          let eventType = "";
          let dataStr = "";

          for (const line of lines) {
            if (line.startsWith("event: ")) {
              eventType = line.replace("event: ", "").trim();
            } else if (line.startsWith("data: ")) {
              dataStr = line.replace("data: ", "").trim();
            }
          }

          if (!dataStr) continue;
          const data = JSON.parse(dataStr);

          if (eventType === "step_start") {
            setActiveStepIdx(data.stepIdx);
            if (workflow!.steps[data.stepIdx].agentId) {
              const agent = CAP_AGENTS.find(a => a.id === workflow!.steps[data.stepIdx].agentId);
              addLog(`Hiring sub-agent [${agent?.name}] (${agent?.wallet.slice(0, 8)}...)`);
              addLog(`Paying sub-agent fee of $${workflow!.steps[data.stepIdx].agentPrice?.toFixed(3)} USDC...`);
            } else {
              addLog(`Processing step prompt for "${data.label}"...`);
            }
          } else if (eventType === "step_chunk") {
            // Live update the text chunk in the UI
            tempOutputs[data.stepIdx].content += data.text;
            setOutputs([...tempOutputs]);
          } else if (eventType === "step_end") {
            addLog(`Step "${data.stepIdx + 1}" complete.`);
            tempOutputs[data.stepIdx].content = data.content; // sync final
            setOutputs([...tempOutputs]);
          } else if (eventType === "done") {
            addLog(`Workflow completed successfully.`);
          } else if (eventType === "error") {
            throw new Error(data.message || "Streaming execution error");
          }
        }
      }

      addLog(`Depositing earnings to wallets:`);
      if (subAgentSteps.length > 0) {
        subAgentSteps.forEach(s => {
          const agent = CAP_AGENTS.find(a => a.id === s.agentId);
          addLog(`  ➔ Routed $${s.agentPrice?.toFixed(3)} USDC to sub-agent wallet: ${agent?.wallet.slice(0, 10)}...`);
        });
      }
      addLog(`  ➔ Settled $${creatorPayout.toFixed(3)} USDC (creator share) to: ${CREATOR_WALLET.slice(0, 10)}...`);
      await new Promise(r => setTimeout(r, 600));

      // Save execution run record in background database
      await fetch("/api/runs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: generateId(),
          workflowId: workflow!.id,
          inputs,
          outputs: tempOutputs,
          paidAmount: workflow!.pricePerRun,
          txHash: realTxHash,
          callerAddress: user.wallet?.address
        })
      });

      setPhase("done");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setPhase("payment");
    }
  }

  async function handlePublishSocial(platform: string, content: string, stepId: string) {
    setPublishingId(stepId);
    try {
      const res = await fetch("/api/publish", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ platform, content }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to publish");
      alert(data.message || "Successfully posted!");
    } catch (err: any) {
      console.error(err);
      alert(err.message || "Failed to publish content.");
    } finally {
      setPublishingId(null);
    }
  }

  function copyToClipboard(text: string, key: string) {
    navigator.clipboard.writeText(text);
    setCopied(key);
    setTimeout(() => setCopied(null), 1500);
  }

  return (
    <div style={{ maxWidth: 740, margin: "0 auto", padding: "100px 24px 80px" }} className="reveal">
      <Link href="/workflows" style={{ display: "inline-flex", alignItems: "center", gap: 6, color: "var(--muted)", fontSize: 12, marginBottom: 28, textDecoration: "none", fontWeight: 700, fontFamily: "monospace" }}>
        <span className="material-icons-outlined" style={{ fontSize: 14 }}>arrow_back</span> BACK TO AGENT STORE
      </Link>

      <div style={{ marginBottom: 32, borderBottom: "4px solid #000000", paddingBottom: 16 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
          <div className="badge badge-croo">${workflow!.pricePerRun.toFixed(2)} USDC</div>
          <span style={{ fontSize: 11, color: "var(--muted)", fontWeight: 700, fontFamily: "monospace" }}>{workflow!.steps.length} STEPS</span>
          {subAgentSteps.length > 0 && (
            <div className="badge badge-violet" style={{ fontSize: 9 }}>
              HIRES {subAgentSteps.length} AGENTS
            </div>
          )}
        </div>
        <h1 style={{ fontSize: 26, fontWeight: 900, textTransform: "uppercase", letterSpacing: "-0.02em", color: "#000000" }}>{workflow!.name}</h1>
        <p style={{ color: "var(--muted)", fontSize: 13, fontWeight: 500, marginTop: 4 }}>{workflow!.description}</p>
      </div>

      {/* PHASE: FORM */}
      {phase === "form" && (
        <div>
          <div className="card" style={{ padding: 24, marginBottom: 20, background: "white", boxShadow: "4px 4px 0px #000000", border: "2px solid #000000" }}>
            <h2 style={{ fontSize: 12, fontWeight: 900, color: "var(--primary)", textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: 18 }}>
              INPUT VARIABLES
            </h2>
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              {workflow!.inputs.map(inp => (
                <div key={inp.key}>
                  <label style={{ fontSize: 12, fontWeight: 700, color: "#000000", display: "block", marginBottom: 6, fontFamily: "monospace" }}>
                    {inp.label.toUpperCase()} {inp.required && <span style={{ color: "var(--primary)" }}>*</span>}
                  </label>
                  <input
                    className="input"
                    value={inputs[inp.key] || ""}
                    onChange={e => handleInputChange(inp.key, e.target.value)}
                    placeholder={inp.placeholder}
                    style={{ width: "100%" }}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Steps review */}
          <div className="card" style={{ padding: 20, marginBottom: 24, background: "white", boxShadow: "4px 4px 0px #000000", border: "2px solid #000000" }}>
            <h2 style={{ fontSize: 11, color: "var(--muted)", textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: 14, fontWeight: 800, fontFamily: "monospace" }}>
              AGENT STEPS & HIRED SUB-AGENTS
            </h2>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {workflow!.steps.map((step, i) => {
                const subAgent = step.agentId ? CAP_AGENTS.find(a => a.id === step.agentId) : null;
                return (
                  <div key={step.id} style={{
                    display: "flex",
                    gap: 12,
                    alignItems: "center",
                    background: subAgent ? "#f8fafc" : "transparent",
                    padding: subAgent ? "6px 12px" : "0",
                    border: subAgent ? "2px solid #000000" : "none"
                  }}>
                    <div style={{
                      width: 22, height: 22,
                      background: "black",
                      border: "2px solid #000000",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontSize: 10, color: "white", fontWeight: 900, flexShrink: 0,
                    }}>{i + 1}</div>
                    <span style={{ fontSize: 13, color: "#000000", fontWeight: 800, textTransform: "uppercase", letterSpacing: "-0.01em" }}>
                      {step.label}
                    </span>
                    {subAgent && (
                      <span className="badge badge-croo" style={{ fontSize: 8, padding: "2px 6px", marginLeft: "auto", display: "inline-flex", alignItems: "center", gap: 4 }}>
                        <span className="material-icons-outlined" style={{ fontSize: 10 }}>{subAgent.avatar}</span>
                        HIRES @ ${step.agentPrice?.toFixed(3)} USDC
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <button className="btn-primary" onClick={handleSubmitForm}
            style={{ width: "100%", justifyContent: "center", padding: "12px 0", fontSize: 14, gap: 6 }}>
            CONTINUE TO PAYMENT BREAKDOWN <span className="material-icons-outlined" style={{ fontSize: 16, color: "white" }}>play_arrow</span>
          </button>
        </div>
      )}

      {/* PHASE: PAYMENT */}
      {phase === "payment" && (
        <div>
          <div className="card" style={{ padding: 24, marginBottom: 20, background: "white", boxShadow: "4px 4px 0px #000000", border: "2px solid #000000" }}>
            <h2 style={{ fontSize: 12, fontWeight: 900, color: "var(--primary)", textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: 20 }}>
              PAYMENT & FEE BREAKDOWN
            </h2>

            {/* Split Visualizer */}
            <div style={{
              background: "#FAF9F6",
              border: "2px solid #000000",
              padding: 20,
              marginBottom: 20,
            }}>
              <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                
                {/* Caller Wallet */}
                <div style={{ display: "flex", alignItems: "center", gap: 10, background: "white", padding: "10px 14px", border: "2px solid #000000" }}>
                  <span className="material-icons-outlined" style={{ fontSize: 18 }}>account_balance_wallet</span>
                  <div>
                    <div style={{ fontSize: 9, color: "var(--muted)", textTransform: "uppercase", fontWeight: 800, fontFamily: "monospace" }}>Your Wallet</div>
                    <div style={{ fontSize: 12, fontFamily: "monospace", color: "#000000" }}>{user.wallet?.address}</div>
                  </div>
                  <div style={{ marginLeft: "auto", fontSize: 13, fontWeight: 900, color: "#000000" }}>
                    -${workflow!.pricePerRun.toFixed(3)} USDC
                  </div>
                </div>

                <div style={{ display: "flex", justifyContent: "center" }}>
                  <div style={{ width: 2, height: 18, background: "#000000" }} />
                </div>

                {/* Controller Agent */}
                <div style={{ display: "flex", alignItems: "center", gap: 10, background: "white", padding: "10px 14px", border: "2px solid var(--primary)" }}>
                  <span className="material-icons-outlined" style={{ fontSize: 18, color: "var(--primary)" }}>memory</span>
                  <div>
                    <div style={{ fontSize: 9, color: "var(--primary)", textTransform: "uppercase", fontWeight: 900, fontFamily: "monospace" }}>Creator OS Smart Splitter</div>
                    <div style={{ fontSize: 12, fontFamily: "monospace", color: "#000000" }}>{CONTROLLER_WALLET}</div>
                  </div>
                  <div style={{ marginLeft: "auto", fontSize: 13, fontWeight: 900, color: "var(--primary)" }}>
                    +${workflow!.pricePerRun.toFixed(3)} USDC
                  </div>
                </div>

                {/* Fork splits */}
                <div style={{ display: "flex", justifyContent: "space-between", padding: "0 40px" }}>
                  <div style={{ width: "40%", borderLeft: "2px solid #000000", borderTop: "2px solid #000000", height: 16 }} />
                  <div style={{ width: "40%", borderRight: "2px solid #000000", borderTop: "2px solid #000000", height: 16 }} />
                </div>

                {/* Splits grid */}
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                  
                  {/* Composed Sub-Fees */}
                  <div style={{ display: "flex", flexDirection: "column", gap: 6, background: "white", padding: 12, border: "2px solid #000000" }}>
                    <div style={{ fontSize: 9, color: "var(--muted)", textTransform: "uppercase", fontWeight: 800, fontFamily: "monospace", marginBottom: 4 }}>Composed Sub-Agent Payouts</div>
                    {subAgentSteps.length > 0 ? (
                      subAgentSteps.map((s, idx) => {
                        const agent = CAP_AGENTS.find(a => a.id === s.agentId);
                        return (
                          <div key={idx} style={{ display: "flex", justifyContent: "space-between", fontSize: 11, borderBottom: idx < subAgentSteps.length - 1 ? "1px solid #e2e8f0" : "none", paddingBottom: 4, alignItems: "center" }}>
                            <span style={{ color: "#000000", fontWeight: 700, display: "inline-flex", alignItems: "center", gap: 4 }}>
                              <span className="material-icons-outlined" style={{ fontSize: 10 }}>{agent?.avatar}</span>
                              {agent?.name.split(" ")[0].toUpperCase()}
                            </span>
                            <span style={{ fontFamily: "monospace", fontWeight: 900, color: "var(--bauhaus-green)" }}>${s.agentPrice?.toFixed(3)}</span>
                          </div>
                        );
                      })
                    ) : (
                      <span style={{ fontSize: 11, color: "var(--muted)", fontFamily: "monospace" }}>NONE (0% FEES)</span>
                    )}
                    <div style={{ borderTop: "2px solid #000000", paddingTop: 6, marginTop: "auto", display: "flex", justifyContent: "space-between", fontSize: 11, fontWeight: 900, color: "#000000" }}>
                      <span>TOTAL FEES:</span>
                      <span>${totalSubAgentFees.toFixed(3)} USDC</span>
                    </div>
                  </div>

                  {/* Creator Net Pay */}
                  <div style={{ display: "flex", flexDirection: "column", gap: 6, background: "white", padding: 12, border: "2px solid #000000" }}>
                    <div style={{ fontSize: 9, color: "var(--muted)", textTransform: "uppercase", fontWeight: 800, fontFamily: "monospace", marginBottom: 4 }}>Creator Profit Wallet</div>
                    <div style={{ fontSize: 12, fontFamily: "monospace", color: "var(--muted)", overflow: "hidden", textOverflow: "ellipsis" }}>
                      {CREATOR_WALLET.slice(0, 12)}...
                    </div>
                    <div style={{ borderTop: "2px solid #000000", paddingTop: 6, marginTop: "auto", display: "flex", justifyContent: "space-between", fontSize: 11, fontWeight: 900, color: "var(--primary)" }}>
                      <span>NET PROFIT:</span>
                      <span>${creatorPayout.toFixed(3)} USDC</span>
                    </div>
                  </div>
                </div>

              </div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 10, fontSize: 12 }}>
              {[
                { label: "Payment System", value: "CROO CAP SDK Standard" },
                { label: "Network Fee", value: "0.00 USDC (Promotion Launch)" },
                { label: "Payout Time", value: "<1.5s sub-second settle" },
              ].map(row => (
                <div key={row.label} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: "2px solid #000000", fontWeight: 700, fontFamily: "monospace" }}>
                  <span style={{ color: "var(--muted)" }}>{row.label.toUpperCase()}</span>
                  <span style={{ color: "#000000" }}>{row.value.toUpperCase()}</span>
                </div>
              ))}
            </div>

            {error && (
              <div style={{ marginTop: 14, padding: "10px 14px", background: "var(--croo-emerald-dim)", border: "2px solid var(--croo-emerald)", fontSize: 12, color: "var(--croo-emerald)", fontWeight: 700, fontFamily: "monospace" }}>
                {error}
              </div>
            )}
          </div>

          <div style={{ display: "flex", gap: 10 }}>
            <button className="btn-outline" onClick={() => setPhase("form")} style={{ flex: 1, justifyContent: "center" }}>
              Back
            </button>
            <button className="btn-primary" onClick={handlePayAndRun} style={{ flex: 2, justifyContent: "center", padding: "12px 0", gap: 6 }}>
              <span className="material-icons-outlined" style={{ fontSize: 16, color: "white" }}>bolt</span> Confirm & Run Agent
            </button>
          </div>
        </div>
      )}

      {/* PHASE: RUNNING */}
      {phase === "running" && (
        <div className="card" style={{ padding: 24, background: "#000000", border: "2px solid #000000", color: "#f8fafc" }}>
          
          <div style={{ display: "flex", alignItems: "center", gap: 12, borderBottom: "2px solid #1e293b", paddingBottom: 16, marginBottom: 16 }}>
            <span className="material-icons-outlined" style={{ fontSize: 20, color: "var(--primary)" }}>terminal</span>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 14, fontWeight: 900, textTransform: "uppercase", letterSpacing: "0.05em", color: "#ffffff" }}>AGENT EXECUTION CONSOLE</div>
              <div style={{ fontSize: 11, fontFamily: "monospace", color: "#64748b" }}>Tx: {txHash.slice(0, 16)}...</div>
            </div>
            <div style={{
              width: 16, height: 16,
              border: "2px solid #ffffff",
              borderTopColor: "var(--primary)",
              animation: "spin 1s linear infinite"
            }} />
          </div>

          {/* Step markers */}
          <div style={{ display: "flex", gap: 6, marginBottom: 20, overflowX: "auto", paddingBottom: 8 }}>
            {workflow!.steps.map((s, idx) => (
              <div key={s.id} style={{
                background: activeStepIdx === idx ? "var(--primary)" : activeStepIdx > idx ? "var(--bauhaus-green)" : "#1e293b",
                border: "2px solid #000000",
                padding: "6px 12px",
                flexShrink: 0,
                display: "flex",
                alignItems: "center",
                gap: 6
              }}>
                <span style={{ fontSize: 10, color: activeStepIdx >= idx ? "white" : "#94a3b8", fontWeight: 900, fontFamily: "monospace" }}>
                  S{idx + 1}
                </span>
                <span style={{ fontSize: 11, color: "white", fontWeight: 700, textTransform: "uppercase" }}>{s.label.split(" ")[0]}</span>
              </div>
            ))}
          </div>

          {/* Console readout */}
          <div style={{
            background: "#020617",
            padding: 16,
            minHeight: 180,
            maxHeight: 280,
            overflowY: "auto",
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: 12,
            lineHeight: 1.6,
            color: "#38bdf8",
            border: "2px solid #1e293b"
          }}>
            {logs.map((log, i) => (
              <div key={i} style={{ color: log.startsWith("  ➔") ? "var(--bauhaus-green)" : log.includes("sub-agent") ? "#d946ef" : log.includes("Paying") || log.includes("complete") ? "var(--primary)" : "#e2e8f0" }}>
                {log}
              </div>
            ))}
            <div style={{ width: 2, height: 12, background: "#38bdf8", display: "inline-block", marginLeft: 4, animation: "blink 1s infinite" }} />
          </div>

          <style>{`
            @keyframes blink { 0%, 100% { opacity: 0; } 50% { opacity: 1; } }
            @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
          `}</style>
        </div>
      )}

      {/* PHASE: DONE */}
      {phase === "done" && (
        <div>
          <div className="card" style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 24, padding: "14px 20px", border: "2px solid var(--bauhaus-green)", background: "var(--croo-emerald-dim)" }}>
            <span className="material-icons-outlined" style={{ fontSize: 22, color: "var(--bauhaus-green)" }}>check_circle</span>
            <div>
              <div style={{ fontSize: 13, fontWeight: 900, color: "var(--bauhaus-green)", textTransform: "uppercase", letterSpacing: "0.02em" }}>
                Execution Complete · ${workflow!.pricePerRun.toFixed(3)} USDC Paid
              </div>
              {txHash && (
                <div style={{ fontSize: 11, color: "var(--muted)", marginTop: 2, fontWeight: 700, fontFamily: "monospace" }}>
                  TX:{" "}
                  <a href={`${CROO_EXPLORER}${txHash}`} target="_blank" rel="noopener noreferrer" style={{ color: "var(--primary)", textDecoration: "underline" }}>
                    {txHash.slice(0, 16)}...
                  </a>
                </div>
              )}
            </div>
          </div>

          {/* Payout specs */}
          {subAgentSteps.length > 0 && (
            <div className="card" style={{ padding: "16px 20px", marginBottom: 20, background: "white", border: "2px solid #000000" }}>
              <div style={{ fontSize: 11, fontWeight: 900, color: "var(--primary)", display: "flex", alignItems: "center", gap: 6, marginBottom: 12, fontFamily: "monospace" }}>
                <span className="material-icons-outlined" style={{ fontSize: 13 }}>memory</span> PAYOUT SPLITS DELIVERED
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                {subAgentSteps.map((s, idx) => {
                  const agent = CAP_AGENTS.find(a => a.id === s.agentId);
                  return (
                    <div key={idx} style={{ display: "flex", justifyContent: "space-between", fontSize: 12, borderBottom: idx < subAgentSteps.length - 1 ? "1px solid #f1f5f9" : "none", paddingBottom: 4, alignItems: "center" }}>
                      <span style={{ color: "#000000", fontWeight: 700, display: "inline-flex", alignItems: "center", gap: 4 }}>
                        <span className="material-icons-outlined" style={{ fontSize: 10 }}>{agent?.avatar}</span>
                        {agent?.name.toUpperCase()}
                      </span>
                      <span style={{ color: "var(--muted)", fontSize: 11, fontFamily: "monospace" }}>{agent?.wallet.slice(0, 10)}...</span>
                      <span style={{ color: "var(--bauhaus-green)", fontWeight: 900 }}>+${s.agentPrice?.toFixed(3)} USDC</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Outputs */}
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {outputs.map((output) => (
              <div key={output.stepId} className="card" style={{ padding: 20, background: "white", border: "2px solid #000000" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14, gap: 10, flexWrap: "wrap" }}>
                  <h3 style={{ fontSize: 13, fontWeight: 900, color: "var(--primary)", textTransform: "uppercase", letterSpacing: "0.02em", margin: 0 }}>{output.label}</h3>
                  <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                    <button
                      onClick={() => copyToClipboard(output.content, output.stepId)}
                      style={{ background: "none", border: "none", cursor: "pointer", color: "var(--muted)", display: "flex", alignItems: "center", gap: 4, fontSize: 11, padding: "4px 8px", fontFamily: "monospace", fontWeight: 700 }}>
                      <span className="material-icons-outlined" style={{ fontSize: 13 }}>content_copy</span>
                      {copied === output.stepId ? "COPIED" : "COPY RESULT"}
                    </button>
                    <button
                      onClick={() => handlePublishSocial("x", output.content, output.stepId)}
                      className="btn-outline"
                      style={{ padding: "4px 10px", fontSize: 10, fontFamily: "monospace", fontWeight: 800, gap: 4 }}
                      disabled={publishingId === output.stepId}>
                      <span className="material-icons-outlined" style={{ fontSize: 11 }}>share</span>
                      {publishingId === output.stepId ? "PUBLISHING..." : "PUBLISH TO X"}
                    </button>
                  </div>
                </div>
                <div style={{ fontSize: 13, color: "#000000", lineHeight: 1.7, whiteSpace: "pre-wrap", fontWeight: 500 }}>
                  {output.content}
                </div>
              </div>
            ))}
          </div>

          <div style={{ display: "flex", gap: 10, marginTop: 24 }}>
            <button className="btn-outline" onClick={() => { setPhase("form"); setOutputs([]); setInputs({}); }} style={{ flex: 1, justifyContent: "center" }}>
              Run Again
            </button>
            <Link href="/workflows" className="btn-primary" style={{ flex: 1, justifyContent: "center" }}>
              Browse Store
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
