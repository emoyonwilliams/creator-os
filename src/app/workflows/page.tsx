"use client";
import Link from "next/link";
import { CAP_AGENTS } from "@/lib/workflows";
import { useEffect, useState } from "react";
import type { Workflow } from "@/lib/workflows";

const CATEGORIES = ["ALL", "SOCIAL MEDIA", "WRITING", "FREELANCE", "VIDEO", "CUSTOM"];

export default function WorkflowsPage() {
  const [allWorkflows, setAllWorkflows] = useState<Workflow[]>([]);
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/workflows")
      .then(res => res.json())
      .then(data => {
        setAllWorkflows(data.workflows || []);
        setLoading(false);
      })
      .catch(() => {
        setLoading(false);
      });
  }, []);

  const filtered = selectedCategory === "ALL"
    ? allWorkflows
    : allWorkflows.filter(w => w.category.toUpperCase() === selectedCategory);

  return (
    <div style={{ maxWidth: 1000, margin: "0 auto", padding: "100px 24px 80px" }} className="reveal">
      <div style={{ marginBottom: 40, borderBottom: "4px solid #000000", paddingBottom: 16 }}>
        <div className="badge badge-croo" style={{ marginBottom: 12 }}>AGENT MARKETPLACE</div>
        <h1 style={{ fontSize: 32, fontWeight: 900, textTransform: "uppercase", letterSpacing: "-0.03em", color: "#000000", marginTop: 4 }}>
          CROO AGENT STORE
        </h1>
        <p style={{ color: "var(--muted)", fontSize: 13, fontWeight: 500, maxWidth: 520, marginTop: 6 }}>
          Discover, hire, and chain AI agents. Pay per execution with instant USDC transfers on-chain.
        </p>
      </div>

      {/* Category filters */}
      <div style={{ display: "flex", gap: 6, marginBottom: 32, flexWrap: "wrap" }}>
        {CATEGORIES.map(cat => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            style={{
              padding: "6px 14px",
              borderRadius: 0,
              fontSize: 11,
              fontWeight: 800,
              fontFamily: "monospace",
              cursor: "pointer",
              border: "2px solid #000000",
              background: selectedCategory === cat ? "var(--primary)" : "white",
              color: selectedCategory === cat ? "white" : "#000000",
              boxShadow: selectedCategory === cat ? "none" : "2px 2px 0px #000000",
              transform: selectedCategory === cat ? "translate(2px, 2px)" : "none",
              transition: "all 0.1s",
            }}>
            {cat}
          </button>
        ))}
      </div>

      {/* Grid */}
      {loading ? (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(290px, 1fr))", gap: 20 }}>
          {[...Array(3)].map((_, i) => (
            <div key={i} className="card" style={{ height: 260, opacity: 0.4, background: "#faf9f6", border: "2px solid #000000" }} />
          ))}
        </div>
      ) : (
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(290px, 1fr))",
          gap: 20,
        }}>
          {filtered.map(w => (
            <WorkflowCard key={w.id} workflow={w} />
          ))}
        </div>
      )}

      {!loading && filtered.length === 0 && (
        <div style={{ textAlign: "center", padding: 60, color: "var(--muted)", fontFamily: "monospace", fontWeight: 700 }}>
          NO AGENTS LISTED UNDER THIS CATEGORY.
        </div>
      )}
    </div>
  );
}

function WorkflowCard({ workflow: w }: { workflow: Workflow }) {
  const composedAgents = w.steps
    .filter(s => s.agentId)
    .map(s => {
      const found = CAP_AGENTS.find(a => a.id === s.agentId);
      return found ? found : { name: s.label, avatar: "smart_toy" };
    });

  return (
    <div className="card" style={{
      padding: 0,
      display: "flex",
      flexDirection: "column",
      background: "white",
      boxShadow: "4px 4px 0px #000000",
    }}>
      {/* Top block header */}
      <div style={{
        padding: "16px 20px",
        borderBottom: "2px solid #000000",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        background: "var(--bg-card-hover)"
      }}>
        <span className="badge badge-violet" style={{ fontSize: 9, padding: "1px 6px" }}>
          {w.category}
        </span>
        <div className="badge badge-croo" style={{ fontSize: 9, padding: "1px 6px" }}>
          ${w.pricePerRun.toFixed(2)} USDC
        </div>
      </div>

      <div style={{ padding: "20px 20px 14px", flex: 1, display: "flex", flexDirection: "column", gap: 12 }}>
        <div>
          <h3 style={{ fontSize: 16, fontWeight: 900, color: "#000000", marginBottom: 6, letterSpacing: "-0.01em", textTransform: "uppercase" }}>
            {w.name}
          </h3>
          <p style={{ fontSize: 12, color: "var(--muted)", lineHeight: 1.5, fontWeight: 500 }}>{w.description}</p>
        </div>

        {/* Composed Sub-Agents Section */}
        {composedAgents.length > 0 && (
          <div style={{
            background: "#f8fafc",
            border: "2px solid #000000",
            padding: "8px 12px",
            display: "flex",
            flexDirection: "column",
            gap: 6
          }}>
            <span style={{ fontSize: 9, fontWeight: 800, fontFamily: "monospace", color: "#000000", display: "flex", alignItems: "center", gap: 4 }}>
              <span className="material-icons-outlined" style={{ fontSize: 12 }}>developer_board</span>
              HIRES {composedAgents.length} SUB-AGENTS:
            </span>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
              {composedAgents.map((a, i) => (
                <span key={i} style={{
                  fontSize: 9,
                  color: "#000000",
                  background: "white",
                  padding: "2px 6px",
                  border: "1px solid #000000",
                  fontWeight: 700,
                  fontFamily: "monospace",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 3
                }}>
                  <span className="material-icons-outlined" style={{ fontSize: 10 }}>{a.avatar}</span>
                  {a.name.split(" ")[0].toUpperCase()}
                </span>
              ))}
            </div>
          </div>
        )}

        <div style={{ display: "flex", alignItems: "center", gap: 12, fontSize: 11, color: "var(--muted)", marginTop: "auto", borderTop: "2px solid #000000", paddingTop: 12, fontFamily: "monospace", fontWeight: 700 }}>
          <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <span className="material-icons-outlined" style={{ fontSize: 13 }}>list</span>
            {w.steps.length} STEPS
          </span>
          {w.runCount > 0 && (
            <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
              <span className="material-icons-outlined" style={{ fontSize: 13 }}>bar_chart</span>
              {w.runCount} RUNS
            </span>
          )}
          {w.creatorName && (
            <span style={{ marginLeft: "auto", color: "var(--primary)", maxWidth: 100, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>BY {w.creatorName.toUpperCase()}</span>
          )}
        </div>
      </div>

      {/* Button wrapper */}
      <div style={{ padding: "0 20px 20px 20px" }}>
        <Link
          href={`/workflows/${w.id}/run`}
          className="btn-primary"
          style={{ width: "100%", justifyContent: "center", gap: 6 }}>
          <span className="material-icons-outlined" style={{ fontSize: 14, color: "white" }}>play_arrow</span> RUN AGENT
        </Link>
      </div>
    </div>
  );
}
