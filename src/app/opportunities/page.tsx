"use client";
import { useEffect, useState } from "react";

interface Opportunity {
  title: string;
  platform: string;
  payout: string;
  effort: "Low" | "Medium" | "High";
  deadline: string;
  match: number;
  description: string;
  link?: string;
  niche: string;
}

const EFFORT_COLORS: Record<string, string> = {
  Low: "var(--bauhaus-green)",
  Medium: "var(--bauhaus-yellow)",
  High: "var(--primary)",
};

export default function OpportunitiesPage() {
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState<"match" | "effort" | "payout">("match");
  const [selectedNiche, setSelectedNiche] = useState<string>("ALL");

  async function fetchOpportunities() {
    setLoading(true);
    try {
      const res = await fetch("/api/opportunities");
      const data = await res.json();
      setOpportunities(data.opportunities || []);
    } catch {
      setOpportunities([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchOpportunities();
  }, []);

  const sorted = [...opportunities].sort((a, b) => {
    if (sortBy === "match") return b.match - a.match;
    if (sortBy === "effort") return ["Low", "Medium", "High"].indexOf(a.effort) - ["Low", "Medium", "High"].indexOf(b.effort);
    return 0;
  });

  const filtered = selectedNiche === "ALL"
    ? sorted
    : sorted.filter(opp => opp.niche === selectedNiche);

  return (
    <div style={{ maxWidth: 860, margin: "0 auto", padding: "100px 24px 80px" }} className="reveal">
      <div style={{ marginBottom: 40, borderBottom: "4px solid #000000", paddingBottom: 16 }}>
        <div className="badge badge-croo" style={{ marginBottom: 12, display: "inline-flex", alignItems: "center", gap: 4 }}>
          <span className="material-icons-outlined" style={{ fontSize: 12 }}>trending_up</span> MATCHED OPPORTUNITIES
        </div>
        <h1 style={{ fontSize: 32, fontWeight: 900, textTransform: "uppercase", letterSpacing: "-0.03em", color: "#000000", marginTop: 4 }}>
          OPPORTUNITY FEED
        </h1>
        <p style={{ color: "var(--muted)", fontSize: 13, fontWeight: 500, maxWidth: 500, marginTop: 6 }}>
          Live remote bounties, global hackathons, and creator tasks matched in real-time.
        </p>
      </div>

      {/* Category filters */}
      <div style={{ display: "flex", gap: 6, marginBottom: 24, flexWrap: "wrap" }}>
        {["ALL", "DEV", "DESIGN", "WRITING", "SECURITY"].map(niche => (
          <button
            key={niche}
            onClick={() => setSelectedNiche(niche)}
            style={{
              padding: "6px 14px",
              borderRadius: 0,
              fontSize: 11,
              fontWeight: 800,
              fontFamily: "monospace",
              cursor: "pointer",
              border: "2px solid #000000",
              background: selectedNiche === niche ? "var(--primary)" : "white",
              color: selectedNiche === niche ? "white" : "#000000",
              boxShadow: selectedNiche === niche ? "none" : "2px 2px 0px #000000",
              transform: selectedNiche === niche ? "translate(2px, 2px)" : "none",
              transition: "all 0.1s",
            }}>
            {niche === "DEV" ? "DEVELOPMENT" : niche === "SECURITY" ? "WEB3 SECURITY" : niche}
          </button>
        ))}
      </div>

      {/* Controls */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 28, flexWrap: "wrap", gap: 12 }}>
        <div style={{ display: "flex", border: "2px solid #000000", background: "white", padding: 0 }}>
          {(["match", "effort", "payout"] as const).map((s, idx, arr) => (
            <button
              key={s}
              onClick={() => setSortBy(s)}
              style={{
                padding: "8px 16px",
                fontSize: 11,
                fontWeight: 800,
                fontFamily: "monospace",
                cursor: "pointer",
                border: "none",
                borderRight: idx < arr.length - 1 ? "2px solid #000000" : "none",
                background: sortBy === s ? "var(--primary)" : "transparent",
                color: sortBy === s ? "white" : "#000000",
                transition: "all 0.1s",
              }}>
              {s.toUpperCase()}
            </button>
          ))}
        </div>
        <button className="btn-outline" onClick={fetchOpportunities} disabled={loading}
          style={{ fontSize: 11, padding: "6px 14px", display: "flex", alignItems: "center", gap: 6 }}>
          <span className="material-icons-outlined" style={{ fontSize: 14, animation: loading ? "spin 1.2s linear infinite" : "none" }}>refresh</span>
          REFRESH FEED
        </button>
      </div>

      {/* List */}
      {loading ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {[...Array(5)].map((_, i) => (
            <div key={i} className="card" style={{ padding: 20, height: 90, opacity: 0.4,
              background: "#faf9f6", border: "2px solid #000000" }} />
          ))}
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {filtered.length === 0 ? (
            <div style={{ textAlign: "center", padding: "60px", color: "var(--muted)", fontFamily: "monospace", fontWeight: 700, border: "2px dashed #000000", background: "white" }}>
              NO OPPORTUNITIES FOUND UNDER THIS CATEGORY.
            </div>
          ) : (
            filtered.map((opp, i) => (
              <div key={i} className="card" style={{
              padding: "18px 24px",
              display: "flex",
              gap: 20,
              alignItems: "center",
              background: "white",
              boxShadow: "3px 3px 0px #000000"
            }}>
              
              {/* Match Score Box */}
              <div style={{
                flexShrink: 0,
                width: 52,
                height: 52,
                background: opp.match >= 5 ? "var(--bauhaus-yellow)" : "#ffffff",
                border: "2px solid #000000",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "2px 2px 0px #000000",
              }}>
                <span style={{ fontSize: 18, fontWeight: 950, color: "#000000", fontFamily: "monospace", lineHeight: 1 }}>{opp.match}/5</span>
                <span style={{ fontSize: 7, textTransform: "uppercase", fontWeight: 900, color: "var(--muted)", letterSpacing: "0.05em", marginTop: 2 }}>MATCH</span>
              </div>

              {/* Content */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 6, gap: 12 }}>
                  <h3 style={{ fontSize: 15, fontWeight: 900, color: "#000000", textTransform: "uppercase", letterSpacing: "-0.01em", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {opp.title}
                  </h3>
                  <div style={{ fontSize: 14, fontWeight: 900, color: "var(--bauhaus-green)", whiteSpace: "nowrap" }}>{opp.payout}</div>
                </div>
                <p style={{ fontSize: 12, color: "var(--muted)", lineHeight: 1.5, marginBottom: 12, fontWeight: 500 }}>{opp.description}</p>
                <div style={{ display: "flex", gap: 16, flexWrap: "wrap", alignItems: "center", fontFamily: "monospace", fontWeight: 700 }}>
                  <span className="badge badge-violet" style={{ fontSize: 9, padding: "1px 6px" }}>
                    {opp.platform.toUpperCase()}
                  </span>
                  <span style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 11, color: EFFORT_COLORS[opp.effort] }}>
                    <span className="material-icons-outlined" style={{ fontSize: 12 }}>circle</span>
                    {opp.effort.toUpperCase()} EFFORT
                  </span>
                  <span style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 11, color: "var(--muted)" }}>
                    <span className="material-icons-outlined" style={{ fontSize: 13 }}>schedule</span>
                    {opp.deadline.toUpperCase()}
                  </span>
                </div>
              </div>

              {opp.link ? (
                <a
                  href={opp.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-outline"
                  style={{ fontSize: 11, padding: "6px 12px", flexShrink: 0, display: "flex", alignItems: "center", gap: 4, textDecoration: "none" }}>
                  <span className="material-icons-outlined" style={{ fontSize: 14 }}>open_in_new</span> APPLY
                </a>
              ) : (
                <button className="btn-outline" style={{ fontSize: 11, padding: "6px 12px", flexShrink: 0, display: "flex", alignItems: "center", gap: 4 }}>
                  <span className="material-icons-outlined" style={{ fontSize: 14 }}>send</span> APPLY
                </button>
              )}
            </div>
          ))
        )}
      </div>
    )}

      <p style={{ textAlign: "center", fontSize: 11, color: "var(--muted)", marginTop: 32, fontFamily: "monospace", fontWeight: 700 }}>
        REAL-TIME MATCH SYSTEM · SYNCED WITH REMOTE PROGRAMMING RSS DATA
      </p>

      <style>{`
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}
