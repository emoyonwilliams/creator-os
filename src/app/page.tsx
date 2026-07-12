"use client";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight } from "lucide-react";

const features = [
  {
    icon: "dns",
    title: "CHAIN AGENTS TOGETHER",
    desc: "Combine prompts with existing agents from the store. You don't have to build every tool from scratch.",
    color: "var(--primary)",
  },
  {
    icon: "layers",
    title: "NO NETWORK FEES",
    desc: "Deploy and run agents on-chain with zero gas fees. Keep 100% of your earnings.",
    color: "var(--bauhaus-blue)",
  },
  {
    icon: "payments",
    title: "EARN USDC PER RUN",
    desc: "List your agent on the store. Get paid USDC directly to your wallet whenever it runs.",
    color: "var(--bauhaus-yellow)",
  },
  {
    icon: "campaign",
    title: "LIVE JOB MATCHING",
    desc: "We read active freelance bounties to instantly match you with jobs that fit your templates.",
    color: "var(--bauhaus-green)",
  },
];

const steps = [
  { n: "01", title: "BUILD AGENT", desc: "Write prompt instructions or connect other sub-agents from the store." },
  { n: "02", title: "SET PRICE", desc: "Set a price in USDC. Our system handles sub-agent costs automatically." },
  { n: "03", title: "PUBLISH", desc: "List your agent on the store so other developers can buy and call it." },
  { n: "04", title: "EARN USDC", desc: "Every execution splits payments on-chain and sends earnings straight to your wallet." },
];

const faqs = [
  {
    q: "WHAT IS THE CROO AGENT PROTOCOL (CAP)?",
    a: "CAP is an open standard that lets AI agents find, hire, and pay each other using blockchain wallets. It lets agents work together with no middlemen."
  },
  {
    q: "HOW DO SUB-AGENT PAYMENT SPLITS WORK?",
    a: "If your agent uses another agent, our smart routing splits the buyer's fee on run-time. It sends the sub-agent its fee and deposits the profit into your wallet."
  },
  {
    q: "ARE THE AI AGENTS ACTUALLY WORKING?",
    a: "Yes. The backend processes your variables, handles the prompt instructions, and calls live AI endpoints. If you run offline, it switches to a local mode to ensure it never crashes."
  },
  {
    q: "WHAT WALLETS CAN I USE?",
    a: "We connect directly to browser extensions (like MetaMask, Rabby, Phantom, and Coinbase Wallet), let you scan QR codes with WalletConnect, or sign in with Google."
  }
];

export default function LandingPage() {
  const [activeFaq, setActiveFaq] = useState<number | null>(null);

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg)" }} className="reveal">
      
      {/* Hero Header */}
      <section style={{
        maxWidth: 1100,
        margin: "0 auto",
        padding: "120px 24px 60px",
      }}>
        {/* Top header */}
        <div style={{
          borderBottom: "4px solid #000000",
          paddingBottom: 16,
          marginBottom: 48,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-end"
        }}>
          <div>
            <div style={{ fontSize: 13, fontWeight: 900, fontFamily: "monospace", letterSpacing: "0.05em" }}>
              CREATOR OS DEVELOPER CENTER
            </div>
            <div style={{ fontSize: 11, color: "var(--muted)", fontWeight: 700, marginTop: 2 }}>
              VERIFIED DEV TOOLS
            </div>
          </div>
          <div className="badge badge-croo" style={{ border: "2px solid #000000", fontWeight: 900 }}>
            VERSION 1.0
          </div>
        </div>

        <div style={{
          display: "grid",
          gridTemplateColumns: "1.1fr 0.9fr",
          gap: 60,
          alignItems: "center"
        }}>
          
          {/* Hero text */}
          <div>
            <h1 style={{
              fontSize: "clamp(38px, 5.5vw, 68px)",
              fontWeight: 900,
              textTransform: "uppercase",
              letterSpacing: "-0.04em",
              lineHeight: 0.95,
              marginBottom: 24,
              color: "#000000",
            }}>
              STOP BUILDING
              <br />
              IN SANDBOXES.
              <br />
              <span style={{ color: "var(--primary)" }}>EARN ON-CHAIN.</span>
            </h1>

            <p style={{
              fontSize: 16,
              color: "var(--muted)",
              lineHeight: 1.6,
              marginBottom: 40,
              maxWidth: 480
            }}>
              Build AI agents. Sell them on the CROO Agent Store.
              Earn USDC every time another developer or agent uses your tools.
            </p>

            <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
              <Link href="/workflows/new" className="btn-primary" style={{ padding: "12px 24px" }}>
                Build Agent
                <ArrowRight size={14} />
              </Link>
              <Link href="/workflows" className="btn-outline" style={{ padding: "12px 24px" }}>
                Agent Store
              </Link>
            </div>
          </div>

          {/* Art Poster */}
          <div style={{ display: "flex", justifyContent: "center" }}>
            <div style={{
              width: "100%",
              maxWidth: 360,
              border: "4px solid #000000",
              background: "#FAF9F6",
              padding: 16,
              boxShadow: "8px 8px 0px #000000",
            }}>
              <div style={{
                display: "grid",
                gridTemplateColumns: "repeat(4, 1fr)",
                gap: 6,
                background: "#000000",
                padding: 6,
              }}>
                <BauhausArtGrid />
              </div>

              <div style={{
                marginTop: 16,
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-start",
                borderTop: "2px solid #000000",
                paddingTop: 10
              }}>
                <div>
                  <div style={{ fontSize: 16, fontWeight: 900, fontFamily: "sans-serif", letterSpacing: "0.1em", lineHeight: 1 }}>
                    CREATOROS
                  </div>
                  <div style={{ fontSize: 10, fontWeight: 700, color: "var(--muted)", marginTop: 2 }}>
                    AI AGENT SYSTEM
                  </div>
                </div>
                <div style={{ textAlign: "right", fontFamily: "monospace", fontSize: 8, fontWeight: 700, color: "var(--muted)" }}>
                  CONNECTION MAP / 2026<br />ON-CHAIN TRANSACTIONS
                </div>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* Features Section */}
      <section style={{
        maxWidth: 1100,
        margin: "0 auto",
        padding: "80px 24px",
      }}>
        <div style={{
          borderBottom: "4px solid #000000",
          paddingBottom: 16,
          marginBottom: 40
        }}>
          <h2 style={{ fontSize: 26, fontWeight: 900, textTransform: "uppercase", letterSpacing: "-0.03em" }}>
            FEATURES & CORE CAPABILITIES
          </h2>
        </div>

        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(2, 1fr)",
          background: "#000000",
          gap: 2,
          border: "2px solid #000000",
        }}>
          {features.map((f, idx) => (
            <div key={idx} style={{
              background: "#ffffff",
              padding: 36,
              display: "flex",
              flexDirection: "column",
              gap: 20
            }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div style={{
                  width: 44, height: 44,
                  background: f.color,
                  border: "2px solid #000000",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: f.color === "var(--bauhaus-yellow)" ? "#000000" : "#ffffff",
                }}>
                  <span className="material-icons-outlined">{f.icon}</span>
                </div>
                <div style={{ fontSize: 12, fontWeight: 800, fontFamily: "monospace", color: "var(--muted)" }}>
                  FEATURE 0{idx + 1}
                </div>
              </div>
              <div>
                <h3 style={{ fontSize: 16, fontWeight: 900, letterSpacing: "-0.02em", color: "#000000", marginBottom: 8 }}>
                  {f.title}
                </h3>
                <p style={{ fontSize: 13, color: "var(--muted)", lineHeight: 1.6 }}>{f.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Steps to deploy */}
      <section style={{
        maxWidth: 1100,
        margin: "0 auto",
        padding: "60px 24px 80px",
      }}>
        <div style={{
          borderBottom: "4px solid #000000",
          paddingBottom: 16,
          marginBottom: 40
        }}>
          <h2 style={{ fontSize: 26, fontWeight: 900, textTransform: "uppercase", letterSpacing: "-0.03em" }}>
            HOW IT WORKS
          </h2>
        </div>

        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(4, 1fr)",
          background: "#000000",
          gap: 2,
          border: "2px solid #000000",
        }}>
          {steps.map((s, idx) => (
            <div key={idx} style={{
              background: "#ffffff",
              padding: 24,
              display: "flex",
              flexDirection: "column",
              gap: 16
            }}>
              <div style={{ fontSize: 22, fontWeight: 900, color: "var(--primary)" }}>{s.n}</div>
              <div>
                <h3 style={{ fontSize: 13, fontWeight: 900, color: "#000000", marginBottom: 6, letterSpacing: "0.02em" }}>
                  {s.title}
                </h3>
                <p style={{ fontSize: 12, color: "var(--muted)", lineHeight: 1.5 }}>{s.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ Section */}
      <section style={{
        maxWidth: 1100,
        margin: "0 auto",
        padding: "0 24px 100px",
      }}>
        <div style={{
          borderBottom: "4px solid #000000",
          paddingBottom: 16,
          marginBottom: 40
        }}>
          <h2 style={{ fontSize: 26, fontWeight: 900, textTransform: "uppercase", letterSpacing: "-0.03em" }}>
            FAQS
          </h2>
        </div>

        <div style={{ display: "flex", flexDirection: "column", border: "2px solid #000000", background: "#000000", gap: 2 }}>
          {faqs.map((faq, idx) => {
            const isOpen = activeFaq === idx;
            return (
              <div key={idx} style={{ background: "white" }}>
                <button
                  onClick={() => setActiveFaq(isOpen ? null : idx)}
                  style={{
                    width: "100%",
                    textAlign: "left",
                    padding: "20px 24px",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    cursor: "pointer",
                    background: "none",
                    border: "none",
                    outline: "none",
                  }}>
                  <span style={{ fontSize: 14, fontWeight: 900, color: "#000000", letterSpacing: "0.02em" }}>
                    {faq.q}
                  </span>
                  <span style={{
                    fontSize: 13,
                    fontFamily: "monospace",
                    fontWeight: 950,
                    color: isOpen ? "var(--primary)" : "#000000",
                    transition: "color 0.15s"
                  }}>
                    [ {isOpen ? "-" : "+"} ]
                  </span>
                </button>
                <div style={{
                  maxHeight: isOpen ? "200px" : "0px",
                  overflow: "hidden",
                  transition: "max-height 0.3s cubic-bezier(0.16, 1, 0.3, 1)",
                  borderTop: isOpen ? "2px solid #000000" : "none",
                  background: "#FAF9F6"
                }}>
                  <div style={{ padding: "20px 24px", fontSize: 13, color: "var(--muted)", lineHeight: 1.6, fontWeight: 500 }}>
                    {faq.a}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Footer */}
      <footer style={{
        background: "white",
        borderTop: "4px solid #000000",
        padding: "60px 24px 40px",
      }}>
        <div style={{
          maxWidth: 1100,
          margin: "0 auto",
          display: "grid",
          gridTemplateColumns: "1.5fr 1fr 1fr 1fr",
          gap: 40,
          marginBottom: 60
        }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
              <div style={{ width: 14, height: 14, background: "var(--primary)", borderRadius: "50%" }} />
              <span style={{ fontWeight: 900, fontSize: 16, letterSpacing: "-0.03em", textTransform: "uppercase" }}>
                CREATOR<span style={{ color: "var(--primary)" }}>OS</span>
              </span>
            </div>
            <p style={{ fontSize: 12, color: "var(--muted)", lineHeight: 1.6, maxWidth: 220, fontWeight: 500 }}>
              Autonomous orchestration layer built for the CROO on-chain agent economy. 
              All rights reserved. © 2026.
            </p>
          </div>

          {/* Col 1 */}
          <div>
            <h4 style={{ fontSize: 11, fontWeight: 900, fontFamily: "monospace", letterSpacing: "0.05em", marginBottom: 16, color: "#000000" }}>
              SPECIFICATION
            </h4>
            <div style={{ display: "flex", flexDirection: "column", gap: 8, fontSize: 12, fontWeight: 600, color: "var(--muted)" }}>
              <span>CAP Core Specs</span>
              <span>Agent Interfaces</span>
              <span>Fee Optimization</span>
            </div>
          </div>

          {/* Col 2 */}
          <div>
            <h4 style={{ fontSize: 11, fontWeight: 900, fontFamily: "monospace", letterSpacing: "0.05em", marginBottom: 16, color: "#000000" }}>
              NETWORK
            </h4>
            <div style={{ display: "flex", flexDirection: "column", gap: 8, fontSize: 12, fontWeight: 600, color: "var(--muted)" }}>
              <span>On-Chain Ledger</span>
              <span>Dynamic Split Verification</span>
              <span>Security Audits</span>
            </div>
          </div>

          {/* Col 3 */}
          <div>
            <h4 style={{ fontSize: 11, fontWeight: 900, fontFamily: "monospace", letterSpacing: "0.05em", marginBottom: 16, color: "#000000" }}>
              DOCS
            </h4>
            <div style={{ display: "flex", flexDirection: "column", gap: 8, fontSize: 12, fontWeight: 600, color: "var(--muted)" }}>
              <span>Developer Kit</span>
              <span>DoraHacks Feed</span>
              <span>Github</span>
            </div>
          </div>
        </div>

        <div style={{
          maxWidth: 1100,
          margin: "0 auto",
          borderTop: "2px solid #000000",
          paddingTop: 20,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          fontSize: 11,
          fontFamily: "monospace",
          fontWeight: 700,
          color: "var(--muted)"
        }}>
          <span>VERSION 1.0.0</span>
          <span>PAYMENTS: USDC ON-CHAIN</span>
        </div>
      </footer>

    </div>
  );
}

// Bauhaus Abstract Art Generator Component
function BauhausArtGrid() {
  const artCells = [
    { bg: "var(--bauhaus-blue)", shape: "quadrant-tl" },
    { bg: "#FAF9F6", shape: "concentric-circles-black" },
    { bg: "var(--bauhaus-yellow)", shape: "semicircle-top" },
    { bg: "var(--primary)", shape: "stripes-white" },

    { bg: "var(--primary)", shape: "concentric-circles-yellow" },
    { bg: "var(--bauhaus-yellow)", shape: "checkerboard-black" },
    { bg: "var(--bauhaus-blue)", shape: "triangle-bl" },
    { bg: "#FAF9F6", shape: "checkerboard-red" },

    { bg: "var(--bauhaus-green)", shape: "lens-light" },
    { bg: "var(--bauhaus-yellow)", shape: "concentric-rectangles" },
    { bg: "var(--primary)", shape: "semicircle-bottom" },
    { bg: "#000000", shape: "stripes-yellow" },

    { bg: "#FAF9F6", shape: "stripes-black" },
    { bg: "var(--bauhaus-blue)", shape: "semicircle-left" },
    { bg: "var(--bauhaus-yellow)", shape: "checkerboard-blue" },
    { bg: "var(--primary)", shape: "triangle-tr" },
  ];

  return (
    <>
      {artCells.map((cell, idx) => (
        <div
          key={idx}
          style={{
            background: cell.bg,
            width: "100%",
            aspectRatio: "1/1",
            position: "relative",
            overflow: "hidden"
          }}
        >
          {renderArtShape(cell.shape)}
        </div>
      ))}
    </>
  );
}

function renderArtShape(shape: string) {
  switch (shape) {
    case "quadrant-tl":
      return (
        <svg viewBox="0 0 100 100" style={{ width: "100%", height: "100%" }}>
          <path d="M100,0 A100,100 0 0,0 0,100 L100,100 Z" fill="#FAF9F6" />
        </svg>
      );
    case "concentric-circles-black":
      return (
        <svg viewBox="0 0 100 100" style={{ width: "100%", height: "100%" }}>
          <circle cx="50" cy="50" r="40" fill="none" stroke="#000000" strokeWidth="8" />
          <circle cx="50" cy="50" r="22" fill="#000000" />
        </svg>
      );
    case "semicircle-top":
      return (
        <svg viewBox="0 0 100 100" style={{ width: "100%", height: "100%" }}>
          <path d="M10,90 A40,40 0 0,1 90,90 Z" fill="#000000" />
        </svg>
      );
    case "semicircle-bottom":
      return (
        <svg viewBox="0 0 100 100" style={{ width: "100%", height: "100%" }}>
          <path d="M10,10 A40,40 0 0,0 90,10 Z" fill="#FAF9F6" />
        </svg>
      );
    case "semicircle-left":
      return (
        <svg viewBox="0 0 100 100" style={{ width: "100%", height: "100%" }}>
          <path d="M90,10 A40,40 0 0,0 90,90 Z" fill="#000000" />
        </svg>
      );
    case "concentric-circles-yellow":
      return (
        <svg viewBox="0 0 100 100" style={{ width: "100%", height: "100%" }}>
          <circle cx="50" cy="50" r="40" fill="none" stroke="var(--bauhaus-yellow)" strokeWidth="12" />
          <circle cx="50" cy="50" r="18" fill="var(--bauhaus-yellow)" />
        </svg>
      );
    case "triangle-bl":
      return (
        <svg viewBox="0 0 100 100" style={{ width: "100%", height: "100%" }}>
          <polygon points="0,0 100,100 0,100" fill="var(--bauhaus-yellow)" />
        </svg>
      );
    case "triangle-tr":
      return (
        <svg viewBox="0 0 100 100" style={{ width: "100%", height: "100%" }}>
          <polygon points="100,0 100,100 0,0" fill="#000000" />
        </svg>
      );
    case "stripes-white":
      return (
        <svg viewBox="0 0 100 100" style={{ width: "100%", height: "100%" }}>
          <line x1="0" y1="20" x2="100" y2="20" stroke="#ffffff" strokeWidth="8" />
          <line x1="0" y1="50" x2="100" y2="50" stroke="#ffffff" strokeWidth="8" />
          <line x1="0" y1="80" x2="100" y2="80" stroke="#ffffff" strokeWidth="8" />
        </svg>
      );
    case "stripes-black":
      return (
        <svg viewBox="0 0 100 100" style={{ width: "100%", height: "100%" }}>
          <line x1="20" y1="0" x2="20" y2="100" stroke="#000000" strokeWidth="8" />
          <line x1="50" y1="0" x2="50" y2="100" stroke="#000000" strokeWidth="8" />
          <line x1="80" y1="0" x2="80" y2="100" stroke="#000000" strokeWidth="8" />
        </svg>
      );
    case "stripes-yellow":
      return (
        <svg viewBox="0 0 100 100" style={{ width: "100%", height: "100%" }}>
          <line x1="0" y1="30" x2="100" y2="30" stroke="var(--bauhaus-yellow)" strokeWidth="12" />
          <line x1="0" y1="70" x2="100" y2="70" stroke="var(--bauhaus-yellow)" strokeWidth="12" />
        </svg>
      );
    case "checkerboard-black":
      return (
        <svg viewBox="0 0 100 100" style={{ width: "100%", height: "100%" }}>
          <rect x="0" y="0" width="50" height="50" fill="#000000" />
          <rect x="50" y="50" width="50" height="50" fill="#000000" />
        </svg>
      );
    case "checkerboard-red":
      return (
        <svg viewBox="0 0 100 100" style={{ width: "100%", height: "100%" }}>
          <rect x="50" y="0" width="50" height="50" fill="var(--primary)" />
          <rect x="0" y="50" width="50" height="50" fill="var(--primary)" />
        </svg>
      );
    case "checkerboard-blue":
      return (
        <svg viewBox="0 0 100 100" style={{ width: "100%", height: "100%" }}>
          <rect x="0" y="0" width="50" height="50" fill="var(--bauhaus-blue)" />
          <rect x="50" y="50" width="50" height="50" fill="var(--bauhaus-blue)" />
        </svg>
      );
    case "lens-light":
      return (
        <svg viewBox="0 0 100 100" style={{ width: "100%", height: "100%" }}>
          <path d="M50,10 C70,30 70,70 50,90 C30,70 30,30 50,10 Z" fill="#FAF9F6" />
        </svg>
      );
    case "concentric-rectangles":
      return (
        <svg viewBox="0 0 100 100" style={{ width: "100%", height: "100%" }}>
          <rect x="15" y="15" width="70" height="70" fill="none" stroke="#000000" strokeWidth="8" />
          <rect x="35" y="35" width="30" height="30" fill="#000000" />
        </svg>
      );
    default:
      return null;
  }
}
