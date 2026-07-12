"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { usePrivy } from "@/components/PrivyWrapper";
import type { Workflow, WorkflowRun } from "@/lib/workflows";

export default function DashboardPage() {
  const router = useRouter();
  const { user, authenticated, loading } = usePrivy();

  const [myWorkflows, setMyWorkflows] = useState<Workflow[]>([]);
  const [runs, setRuns] = useState<WorkflowRun[]>([]);
  const [dbLoading, setDbLoading] = useState(true);
  const [hasTwitter, setHasTwitter] = useState(false);

  // Redirection guard if not authenticated
  useEffect(() => {
    if (!loading && !authenticated) {
      router.push("/login");
    }
  }, [authenticated, loading, router]);

  useEffect(() => {
    if (!authenticated || !user) return;

    setDbLoading(true);
    // Fetch workflows, execution runs, and session info in parallel
    Promise.all([
      fetch("/api/workflows").then(res => res.json()),
      fetch("/api/runs").then(res => res.json()),
      fetch("/api/auth/session").then(res => res.json())
    ])
      .then(([workflowsData, runsData, sessionData]) => {
        const list = (workflowsData.workflows || []) as Workflow[];
        // Filter agents owned by the authenticated developer
        const userWorkflows = list.filter(
          w => w.creatorName === user.displayName || w.creatorName === user.wallet?.address
        );
        setMyWorkflows(userWorkflows);
        setRuns(runsData.runs || []);
        if (sessionData && sessionData.user) {
          setHasTwitter(sessionData.user.hasTwitter || false);
        }
        setDbLoading(false);
      })
      .catch(() => {
        setDbLoading(false);
      });
  }, [authenticated, user]);

  // Loading skeleton block (prevents flashings of unauthenticated panels)
  if (loading || !authenticated) {
    return (
      <div style={{ maxWidth: 900, margin: "0 auto", padding: "120px 24px", textAlign: "center" }}>
        <div style={{
          width: 32, height: 32,
          border: "4px solid #000000",
          borderTopColor: "var(--primary)",
          animation: "spin 1s linear infinite",
          margin: "0 auto 16px"
        }} />
        <div style={{ fontSize: 11, fontWeight: 900, fontFamily: "monospace", color: "var(--muted)" }}>
          VERIFYING DEVELOPER ACCOUNT SYSTEM...
        </div>
        <style>{`
          @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        `}</style>
      </div>
    );
  }

  const totalEarned = runs.reduce((acc, r) => acc + r.paidAmount, 0);

  return (
    <div style={{ maxWidth: 900, margin: "0 auto", padding: "100px 24px 80px" }} className="reveal">
      <div style={{ marginBottom: 40, borderBottom: "4px solid #000000", paddingBottom: 16 }}>
        <h1 style={{ fontSize: 32, fontWeight: 900, textTransform: "uppercase", letterSpacing: "-0.03em", marginBottom: 4, color: "#000000" }}>
          MY AGENTS
        </h1>
        <div style={{ fontSize: 11, fontWeight: 700, color: "var(--muted)", fontFamily: "monospace", letterSpacing: "0.02em" }}>
          BUILD AND MANAGE YOUR AI AGENTS
        </div>
      </div>

      {/* Metrics Bar */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(3, 1fr)",
        background: "#000000",
        gap: 2,
        border: "2px solid #000000",
        marginBottom: 48
      }}>
        {[
          { icon: "psychology", label: "MY AGENTS", value: myWorkflows.length, color: "var(--primary)" },
          { icon: "play_arrow", label: "TOTAL AGENT RUNS", value: runs.length, color: "var(--bauhaus-blue)" },
          { icon: "payments", label: "TOTAL INCOME (USDC)", value: `${totalEarned.toFixed(3)}`, color: "var(--bauhaus-green)" },
        ].map(s => (
          <div key={s.label} style={{ background: "#ffffff", padding: "20px 24px", display: "flex", gap: 16, alignItems: "center" }}>
            <div style={{
              width: 38, height: 38,
              background: s.color,
              border: "2px solid #000000",
              display: "flex", alignItems: "center", justifyContent: "center",
              color: "#ffffff",
              flexShrink: 0
            }}>
              <span className="material-icons-outlined" style={{ fontSize: 20 }}>{s.icon}</span>
            </div>
            <div>
              <div style={{ fontSize: 22, fontWeight: 900, letterSpacing: "-0.02em", color: "#000000", lineHeight: 1.1 }}>{s.value}</div>
              <div style={{ fontSize: 9, color: "var(--muted)", fontFamily: "monospace", fontWeight: 700, letterSpacing: "0.05em", marginTop: 4 }}>{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Connected Accounts & Social Settings */}
      <section className="card" style={{ padding: "18px 24px", marginBottom: 36, background: "white", boxShadow: "4px 4px 0px #000000", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 14 }}>
        <div>
          <h3 style={{ fontSize: 13, fontWeight: 900, color: "#000000", textTransform: "uppercase", letterSpacing: "0.02em" }}>SOCIAL CONNECTIVITY</h3>
          <p style={{ fontSize: 11, color: "var(--muted)", fontWeight: 500, marginTop: 4 }}>Link your X (Twitter) profile to automatically publish AI-generated copy from your runs.</p>
        </div>
        <div>
          {hasTwitter ? (
            <div style={{ display: "flex", alignItems: "center", gap: 8, background: "#f8fafc", border: "2px solid #000000", padding: "6px 14px", fontFamily: "monospace", fontSize: 11, fontWeight: 800 }}>
              <span className="material-icons-outlined" style={{ fontSize: 14, color: "var(--bauhaus-green)" }}>check_circle</span>
              X (TWITTER) CONNECTED
            </div>
          ) : (
            <button
              onClick={() => {
                const clientId = "Mlp5SkFEYmUtTGxZdlRtNTREbmY6MTpjaQ";
                const redirectUri = encodeURIComponent("http://127.0.0.1:3000/api/auth/twitter/callback");
                const authUrl = `https://twitter.com/i/oauth2/authorize?response_type=code&client_id=${clientId}&redirect_uri=${redirectUri}&scope=tweet.read%20tweet.write%20users.read&state=state-value&code_challenge=challenge&code_challenge_method=plain`;
                window.location.href = authUrl;
              }}
              className="btn-outline"
              style={{ fontSize: 11, padding: "6px 14px", display: "flex", alignItems: "center", gap: 6 }}
            >
              <span className="material-icons-outlined" style={{ fontSize: 14 }}>share</span>
              LINK X ACCOUNT
            </button>
          )}
        </div>
      </section>

      {/* Deployed Agents List */}
      <div style={{ marginBottom: 48 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
          <h2 style={{ fontSize: 18, fontWeight: 900, textTransform: "uppercase", color: "#000000", letterSpacing: "-0.01em" }}>
            DEPLOYED AGENTS
          </h2>
          <Link href="/workflows/new" className="btn-primary" style={{ fontSize: 11, padding: "6px 12px" }}>
            <span className="material-icons-outlined" style={{ fontSize: 14 }}>add</span> NEW AGENT
          </Link>
        </div>

        {dbLoading ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {[...Array(2)].map((_, i) => (
              <div key={i} className="card" style={{ height: 70, opacity: 0.4, background: "#faf9f6", border: "2px solid #000000" }} />
            ))}
          </div>
        ) : myWorkflows.length === 0 ? (
          <div className="card" style={{ padding: 48, textAlign: "center", background: "white", boxShadow: "4px 4px 0px #000000" }}>
            <div style={{ marginBottom: 16 }}>
              <span className="material-icons-outlined" style={{ fontSize: 44, color: "var(--primary)" }}>smart_toy</span>
            </div>
            <p style={{ color: "var(--muted)", marginBottom: 20, fontSize: 13, fontWeight: 500 }}>
              You haven't deployed any custom AI agents yet.
            </p>
            <Link href="/workflows/new" className="btn-primary" style={{ fontSize: 12 }}>
              <span className="material-icons-outlined" style={{ fontSize: 14 }}>add</span> BUILD AGENT
            </Link>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {myWorkflows.map(w => (
              <div key={w.id} className="card" style={{ padding: "16px 20px", display: "flex", alignItems: "center", gap: 16, background: "white", boxShadow: "4px 4px 0px #000000" }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 900, fontSize: 14, marginBottom: 3, color: "#000000", letterSpacing: "0.01em" }}>{w.name}</div>
                  <div style={{ color: "var(--muted)", fontSize: 12, fontWeight: 500 }}>{w.steps.length} steps · {w.category}</div>
                </div>
                <div style={{ fontSize: 13, color: "var(--primary)", fontWeight: 900, minWidth: 70, textAlign: "right" }}>
                  ${w.pricePerRun.toFixed(2)} USDC
                </div>
                <div className={w.isPublic ? "badge badge-croo" : "badge badge-violet"} style={{ fontSize: 9 }}>
                  {w.isPublic ? "STORE" : "PRIVATE"}
                </div>
                <Link href={`/workflows/${w.id}/run`} className="btn-outline" style={{ fontSize: 11, padding: "5px 10px" }}>
                  <span className="material-icons-outlined" style={{ fontSize: 14 }}>play_arrow</span> RUN
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Recent Executions */}
      {runs.length > 0 && (
        <div>
          <h2 style={{ fontSize: 18, fontWeight: 900, textTransform: "uppercase", marginBottom: 20, color: "#000000", letterSpacing: "-0.01em" }}>
            RECENT EXECUTIONS
          </h2>
          <div style={{ width: "100%", overflowX: "auto", border: "2px solid #000000", background: "white", boxShadow: "4px 4px 0px #000000" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13, textAlign: "left" }}>
              <thead>
                <tr style={{ borderBottom: "2px solid #000000", background: "#000000", color: "#ffffff" }}>
                  <th style={{ padding: "12px 16px", fontWeight: 700, textTransform: "uppercase", fontSize: 11 }}>AGENT NAME</th>
                  <th style={{ padding: "12px 16px", fontWeight: 700, textTransform: "uppercase", fontSize: 11 }}>OUTPUT DATA</th>
                  <th style={{ padding: "12px 16px", fontWeight: 700, textTransform: "uppercase", fontSize: 11, textAlign: "right" }}>INCOME COLLECTED</th>
                  <th style={{ padding: "12px 16px", fontWeight: 700, textTransform: "uppercase", fontSize: 11, textAlign: "right" }}>EXECUTION DATE</th>
                </tr>
              </thead>
              <tbody>
                {runs.slice(0, 8).map(run => {
                  return (
                    <tr key={run.id} style={{ borderBottom: "2px solid #000000" }}>
                      <td style={{ padding: "12px 16px", color: "#000000", fontWeight: 900 }}>{run.workflowId.toUpperCase()}</td>
                      <td style={{ padding: "12px 16px", color: "var(--muted)", fontWeight: 500 }}>{run.outputs.length} nodes</td>
                      <td style={{ padding: "12px 16px", color: "var(--bauhaus-green)", fontWeight: 900, textAlign: "right" }}>+${run.paidAmount.toFixed(3)}</td>
                      <td style={{ padding: "12px 16px", color: "var(--muted)", textAlign: "right", fontFamily: "monospace" }}>{new Date(run.createdAt).toLocaleDateString()}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
