"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { usePrivy } from "@/components/PrivyWrapper";
import { generateId, CAP_AGENTS } from "@/lib/workflows";
import type { WorkflowStep, WorkflowInput } from "@/lib/workflows";

const STEP_TYPES = ["hook", "caption", "script", "text_generation", "brief", "custom"] as const;
const CATEGORIES = ["Social Media", "Writing", "Freelance", "Video", "Custom"];

export default function NewWorkflowPage() {
  const router = useRouter();
  const { user, authenticated, loading } = usePrivy();
  
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Social Media");
  const [pricePerRun, setPricePerRun] = useState("0.08");
  const [isPublic, setIsPublic] = useState(true);

  const [inputs, setInputs] = useState<WorkflowInput[]>([]);
  const [steps, setSteps] = useState<WorkflowStep[]>([]);

  const [saving, setSaving] = useState(false);

  // Redirection guard if not authenticated
  useEffect(() => {
    if (!loading && !authenticated) {
      router.push("/login");
    }
  }, [authenticated, loading, router]);

  const totalSubAgentFees = steps.reduce((sum, s) => sum + (s.agentPrice || 0), 0);

  function addInput() {
    setInputs(prev => [...prev, { key: `input_${prev.length + 1}`, label: "", placeholder: "", required: false }]);
  }

  function updateInput(idx: number, field: keyof WorkflowInput, value: string | boolean) {
    setInputs(prev => prev.map((inp, i) => i === idx ? { ...inp, [field]: value } : inp));
  }

  function removeInput(idx: number) {
    setInputs(prev => prev.filter((_, i) => i !== idx));
  }

  function addStep() {
    setSteps(prev => [...prev, { id: generateId(), type: "text_generation", label: "New Step", prompt: "" }]);
  }

  function updateStep(idx: number, field: keyof WorkflowStep, value: any) {
    setSteps(prev => prev.map((s, i) => i === idx ? { ...s, [field]: value } : s));
  }

  function handleAgentSelect(idx: number, agentId: string) {
    if (!agentId) {
      setSteps(prev => prev.map((s, i) => i === idx ? { ...s, agentId: undefined, agentPrice: undefined, label: "New Step" } : s));
      return;
    }
    const agent = CAP_AGENTS.find(a => a.id === agentId);
    if (agent) {
      setSteps(prev => prev.map((s, i) => i === idx ? {
        ...s,
        agentId: agent.id,
        agentPrice: agent.price,
        label: `${agent.name}`,
        prompt: `Execute using ${agent.name} on input: ${s.prompt || "previous outputs"}`
      } : s));
    }
  }

  function removeStep(idx: number) {
    setSteps(prev => prev.filter((_, i) => i !== idx));
  }

  async function handleSave() {
    if (!authenticated || !user) return;
    if (!name.trim()) { alert("Give your agent a name."); return; }
    if (steps.length === 0) { alert("Add at least one step."); return; }

    setSaving(true);
    try {
      const generatedIdVal = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") + "-" + Math.floor(Math.random()*1000);
      
      const res = await fetch("/api/workflows", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: generatedIdVal,
          name: name.trim(),
          description: description.trim(),
          category,
          pricePerRun: parseFloat(pricePerRun) || 0.08,
          steps,
          inputs,
          isPublic,
          creatorName: user.displayName || user.wallet?.address
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to deploy agent");
      
      router.push(`/workflows/${generatedIdVal}/run`);
    } catch (err: any) {
      alert(err.message || "Could not deploy agent.");
    } finally {
      setSaving(false);
    }
  }

  if (loading || !authenticated || !user) {
    return (
      <div style={{ maxWidth: 720, margin: "0 auto", padding: "120px 24px", textAlign: "center" }}>
        <div style={{
          width: 32, height: 32,
          border: "4px solid #000000",
          borderTopColor: "var(--primary)",
          animation: "spin 1s linear infinite",
          margin: "0 auto 16px"
        }} />
        <div style={{ fontSize: 11, fontWeight: 900, fontFamily: "monospace", color: "var(--muted)" }}>
          VERIFYING BUILDER PRIVILEGES...
        </div>
        <style>{`
          @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        `}</style>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 720, margin: "0 auto", padding: "100px 24px 80px" }} className="reveal">
      <div style={{ marginBottom: 40, borderBottom: "4px solid #000000", paddingBottom: 16 }}>
        <h1 style={{ fontSize: 32, fontWeight: 900, textTransform: "uppercase", letterSpacing: "-0.03em", marginBottom: 4, color: "#000000" }}>
          CREATE AN AGENT
        </h1>
        <div style={{ fontSize: 11, fontWeight: 700, color: "var(--muted)", fontFamily: "monospace", letterSpacing: "0.02em" }}>
          BUILD A CUSTOM AI AGENT SERVICE
        </div>
      </div>

      {/* Basic info */}
      <section className="card" style={{ padding: 24, marginBottom: 20, background: "white", boxShadow: "4px 4px 0px #000000" }}>
        <h2 style={{ fontSize: 12, fontWeight: 900, marginBottom: 18, color: "var(--primary)", textTransform: "uppercase", letterSpacing: "0.04em" }}>
          AGENT DETAILS
        </h2>
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div>
            <label style={{ fontSize: 12, color: "#000000", display: "block", marginBottom: 6, fontWeight: 700, fontFamily: "monospace" }}>NAME *</label>
            <input className="input" value={name} onChange={e => setName(e.target.value)} placeholder="e.g. UGC Social Concept Agent" />
          </div>
          <div>
            <label style={{ fontSize: 12, color: "#000000", display: "block", marginBottom: 6, fontWeight: 700, fontFamily: "monospace" }}>DESCRIPTION</label>
            <textarea className="input" value={description} onChange={e => setDescription(e.target.value)}
              placeholder="What specialized tasks does this agent solve? Who's it for?"
              style={{ resize: "vertical", minHeight: 72 }} />
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
            <div>
              <label style={{ fontSize: 12, color: "#000000", display: "block", marginBottom: 6, fontWeight: 700, fontFamily: "monospace" }}>CATEGORY</label>
              <select className="input" value={category} onChange={e => setCategory(e.target.value)}
                style={{ cursor: "pointer" }}>
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label style={{ fontSize: 12, color: "#000000", display: "block", marginBottom: 6, fontWeight: 700, fontFamily: "monospace" }}>PRICE PER RUN (USDC)</label>
              <input className="input" type="number" min="0.001" step="0.01" value={pricePerRun}
                onChange={e => setPricePerRun(e.target.value)} placeholder="0.08" />
            </div>
            <div>
              <label style={{ fontSize: 12, color: "#000000", display: "block", marginBottom: 6, fontWeight: 700, fontFamily: "monospace" }}>VISIBILITY</label>
              <select className="input" value={isPublic ? "public" : "private"}
                onChange={e => setIsPublic(e.target.value === "public")} style={{ cursor: "pointer" }}>
                <option value="public">Listed on Store</option>
                <option value="private">Private (Only Me)</option>
              </select>
            </div>
          </div>
        </div>
      </section>

      {/* Cost Warnings */}
      {totalSubAgentFees > 0 && (
        <div style={{
          background: "#FAF9F6",
          border: "2px solid #000000",
          padding: "14px 18px",
          marginBottom: 20,
          display: "flex",
          gap: 12,
          alignItems: "flex-start",
          fontSize: 13,
          color: "#000000"
        }}>
          <span className="material-icons-outlined" style={{ fontSize: 20, color: "var(--primary)" }}>memory</span>
          <div>
            <div style={{ fontWeight: 900, color: "var(--primary)", textTransform: "uppercase", fontSize: 12 }}>COST WARNING (COMPOSED AGENTS)</div>
            <div style={{ marginTop: 2, color: "var(--muted)", lineHeight: 1.5, fontWeight: 500 }}>
              This agent hires other sub-agents. Executing it will cost **${totalSubAgentFees.toFixed(3)} USDC**. 
              We recommend setting your price to at least **${(totalSubAgentFees * 1.5).toFixed(2)} USDC** to remain profitable.
            </div>
          </div>
        </div>
      )}

      {/* Inputs */}
      <section className="card" style={{ padding: 24, marginBottom: 20, background: "white", boxShadow: "4px 4px 0px #000000" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <h2 style={{ fontSize: 12, fontWeight: 900, color: "var(--primary)", textTransform: "uppercase", letterSpacing: "0.04em" }}>
            INPUTS NEEDED FROM USER
          </h2>
          <button className="btn-outline" style={{ fontSize: 11, padding: "5px 12px", gap: 4 }} onClick={addInput}>
            <span className="material-icons-outlined" style={{ fontSize: 14 }}>add</span> Add Input
          </button>
        </div>
        <p style={{ fontSize: 12, color: "var(--muted)", marginBottom: 16, fontWeight: 500 }}>
          Variables the user must supply when running the agent. You can reference them as{" "}
          <code style={{ background: "#f1f5f9", padding: "1px 5px", border: "1px solid #cbd5e1", color: "var(--primary)", fontFamily: "monospace" }}>{"{variable_name}"}</code>.
        </p>
        {inputs.length === 0 ? (
          <div style={{ textAlign: "center", padding: "24px", border: "2px dashed #000000", background: "#f8fafc", color: "var(--muted)", fontFamily: "monospace", fontSize: 11, fontWeight: 700 }}>
            NO INPUT VARIABLES DEFINED. (OPTIONAL) CLICK "+ ADD INPUT" TO SPECIFY USER PARAMETERS.
          </div>
        ) : (
          <>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 36px", gap: 12, marginBottom: 8, paddingRight: 4 }}>
              <span style={{ fontSize: 10, color: "var(--muted)", fontFamily: "monospace", fontWeight: 900, textTransform: "uppercase" }}>Key (Variable)</span>
              <span style={{ fontSize: 10, color: "var(--muted)", fontFamily: "monospace", fontWeight: 900, textTransform: "uppercase" }}>Label</span>
              <span style={{ fontSize: 10, color: "var(--muted)", fontFamily: "monospace", fontWeight: 900, textTransform: "uppercase" }}>Placeholder</span>
              <span />
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {inputs.map((inp, i) => (
                <div key={i} style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 36px", gap: 12, alignItems: "center" }}>
                  <input className="input" value={inp.key} onChange={e => updateInput(i, "key", e.target.value)}
                    placeholder="e.g. topic_name" style={{ fontSize: 12 }} />
                  <input className="input" value={inp.label} onChange={e => updateInput(i, "label", e.target.value)}
                    placeholder="e.g. Topic Name" style={{ fontSize: 12 }} />
                  <input className="input" value={inp.placeholder} onChange={e => updateInput(i, "placeholder", e.target.value)}
                    placeholder="e.g. Enter topic..." style={{ fontSize: 12 }} />
                  <button onClick={() => removeInput(i)}
                    style={{ background: "none", border: "none", cursor: "pointer", color: "var(--muted)", padding: 8, display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <span className="material-icons-outlined" style={{ fontSize: 18 }}>delete</span>
                  </button>
                </div>
              ))}
            </div>
          </>
        )}
      </section>

      {/* Steps */}
      <section className="card" style={{ padding: 24, marginBottom: 28, background: "white", boxShadow: "4px 4px 0px #000000" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <h2 style={{ fontSize: 12, fontWeight: 900, color: "var(--primary)", textTransform: "uppercase", letterSpacing: "0.04em" }}>
            AGENT RUN STEPS & ROUTING
          </h2>
          <button className="btn-outline" style={{ fontSize: 11, padding: "5px 12px", gap: 4 }} onClick={addStep}>
            <span className="material-icons-outlined" style={{ fontSize: 14 }}>add</span> Add Step
          </button>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {steps.length === 0 ? (
            <div style={{ textAlign: "center", padding: "30px", border: "2px dashed #000000", background: "#f8fafc", color: "var(--muted)", fontFamily: "monospace", fontSize: 11, fontWeight: 700 }}>
              NO RUN STEPS DEFINED. CLICK "+ ADD STEP" TO START BUILDING YOUR PIPELINE.
            </div>
          ) : (
            steps.map((step, i) => (
              <div key={step.id} style={{ display: "flex", gap: 12 }}>
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", flexShrink: 0, paddingTop: 10 }}>
                  <div style={{
                    width: 28, height: 28,
                    background: "#000000",
                    border: "2px solid #000000",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: 11, color: "white", fontWeight: 900,
                  }}>
                    {i + 1}
                  </div>
                  {i < steps.length - 1 && <div className="step-line" style={{ flex: 1, minHeight: 20, marginTop: 4 }} />}
                </div>
                <div style={{ flex: 1, border: "2px solid #000000", padding: 16, background: "white" }}>
                  
                  {/* Step Header */}
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "2px solid #f1f5f9", paddingBottom: 10, marginBottom: 14 }}>
                    <span style={{ fontSize: 10, fontWeight: 900, color: "var(--primary)", fontFamily: "monospace" }}>STEP CONFIGURATION</span>
                    <button onClick={() => removeStep(i)}
                      style={{ background: "none", border: "none", cursor: "pointer", color: "var(--primary)", display: "flex", alignItems: "center", gap: 4, fontSize: 10, fontFamily: "monospace", fontWeight: 800 }}>
                      <span className="material-icons-outlined" style={{ fontSize: 14 }}>delete</span>
                      DELETE STEP
                    </button>
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12, marginBottom: 12 }}>
                    <div>
                      <label style={{ fontSize: 10, color: "var(--muted)", display: "block", marginBottom: 4, fontFamily: "monospace", fontWeight: 900 }}>STEP LABEL</label>
                      <input className="input" value={step.label} onChange={e => updateStep(i, "label", e.target.value)}
                        placeholder="e.g. Hook Writer" style={{ fontSize: 12 }} />
                    </div>
                    <div>
                      <label style={{ fontSize: 10, color: "var(--muted)", display: "block", marginBottom: 4, fontFamily: "monospace", fontWeight: 900 }}>STEP TYPE</label>
                      <select
                        className="input"
                        value={step.agentId ? "cap_agent" : "standard"}
                        onChange={e => handleAgentSelect(i, e.target.value === "cap_agent" ? CAP_AGENTS[0].id : "")}
                        style={{ fontSize: 12, cursor: "pointer" }}
                      >
                        <option value="standard">LLM Prompt</option>
                        <option value="cap_agent">Hire Sub-Agent</option>
                      </select>
                    </div>

                    {step.agentId ? (
                      <div>
                        <label style={{ fontSize: 10, color: "var(--muted)", display: "block", marginBottom: 4, fontFamily: "monospace", fontWeight: 900 }}>CHOOSE AGENT</label>
                        <select
                          className="input"
                          value={step.agentId}
                          onChange={e => handleAgentSelect(i, e.target.value)}
                          style={{ fontSize: 12, cursor: "pointer", color: "var(--primary)", fontWeight: 800 }}
                        >
                          {CAP_AGENTS.map(a => (
                            <option key={a.id} value={a.id}>
                              {a.name.toUpperCase()} (${a.price.toFixed(3)} USDC)
                            </option>
                          ))}
                        </select>
                      </div>
                    ) : (
                      <div>
                        <label style={{ fontSize: 10, color: "var(--muted)", display: "block", marginBottom: 4, fontFamily: "monospace", fontWeight: 900 }}>CONTENT TYPE</label>
                        <select className="input" value={step.type} onChange={e => updateStep(i, "type", e.target.value)}
                          style={{ fontSize: 12, cursor: "pointer" }}>
                          {STEP_TYPES.map(t => <option key={t} value={t}>{t.replace("_", " ").toUpperCase()}</option>)}
                        </select>
                      </div>
                    )}
                  </div>

                  <div>
                    <label style={{ fontSize: 10, color: "var(--muted)", display: "block", marginBottom: 4, fontFamily: "monospace", fontWeight: 900 }}>
                      {step.agentId ? "INPUT PASSED TO COMPOSED AGENT" : "PROMPT TEMPLATE (USE {VARIABLE_NAME} OR {STEP-1})"}
                    </label>
                    <textarea className="input" value={step.prompt} onChange={e => updateStep(i, "prompt", e.target.value)}
                      placeholder={step.agentId ? "Argument payload sent to the agent..." : "Write a hook. Context: {step-1}."}
                      style={{ resize: "vertical", minHeight: 80, fontSize: 12, lineHeight: 1.6 }} />
                  </div>

                  {step.agentId && (
                    <div style={{ display: "flex", gap: 10, marginTop: 10, fontSize: 11, color: "#000000", background: "#f8fafc", padding: "8px 12px", border: "2px solid #000000", fontFamily: "monospace" }}>
                      <span style={{ fontWeight: 900, color: "var(--primary)" }}>USDC Split Payout:</span>
                      <span>Sub-agent wallet: `{(CAP_AGENTS.find(a => a.id === step.agentId)?.wallet || "").slice(0, 10)}...`</span>
                      <span style={{ marginLeft: "auto", fontWeight: 900, color: "var(--bauhaus-green)" }}>+${step.agentPrice?.toFixed(3)} USDC</span>
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Save */}
      <div style={{ display: "flex", gap: 12, justifyContent: "flex-end" }}>
        <button className="btn-outline" onClick={() => router.back()}>Cancel</button>
        <button className="btn-primary" onClick={handleSave} disabled={saving} style={{ opacity: saving ? 0.6 : 1, gap: 4 }}>
          {saving ? "Deploying..." : "Create & Deploy Agent"}
          <span className="material-icons-outlined" style={{ fontSize: 15, color: "white" }}>arrow_forward</span>
        </button>
      </div>
    </div>
  );
}
