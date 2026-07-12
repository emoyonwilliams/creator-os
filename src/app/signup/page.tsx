"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { usePrivy } from "@/components/PrivyWrapper";

export default function SignupPage() {
  const router = useRouter();
  const { loginWithEmail, verifyOTP, loginWithGoogle, authenticated } = usePrivy();

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [step, setStep] = useState<"register" | "otp" | "loading">("register");
  const [error, setError] = useState("");
  const [countdown, setCountdown] = useState(0);

  // Redirect on successful authentication
  useEffect(() => {
    if (authenticated) {
      router.push("/dashboard");
    }
  }, [authenticated, router]);

  // Check for oauth errors on mount
  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const errParam = params.get("error");
      if (errParam) {
        setError(decodeURIComponent(errParam));
        // Clear error param from URL
        const cleanUrl = window.location.pathname;
        window.history.replaceState({}, document.title, cleanUrl);
      }
    }
  }, []);

  // Countdown timer for resending OTP
  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    if (!username.trim()) {
      setError("Please choose a developer username.");
      return;
    }
    if (!email.trim() || !email.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }
    setError("");
    setStep("loading");

    try {
      await loginWithEmail(email);
      setStep("otp");
      setCountdown(60);
    } catch (err: any) {
      setError(err.message || "Failed to send code.");
      setStep("register");
    }
  }

  async function handleVerifyOTP(e: React.FormEvent) {
    e.preventDefault();
    if (code.length < 6) {
      setError("Verification code must be 6 digits.");
      return;
    }
    setError("");
    setStep("loading");

    try {
      await verifyOTP(email, code);
    } catch (err: any) {
      setError("Invalid verification code. Please try again.");
      setStep("otp");
    }
  }

  async function handleGoogleLogin() {
    setError("");
    setStep("loading");
    try {
      await loginWithGoogle();
    } catch (err: any) {
      setError(err.message || "Google authentication failed.");
      setStep("register");
    }
  }

  return (
    <div style={{
      minHeight: "100vh",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: "100px 24px 60px",
      background: "var(--bg)"
    }} className="reveal">
      <div className="card" style={{
        background: "white",
        width: "100%",
        maxWidth: 400,
        padding: 36,
        boxShadow: "6px 6px 0px #000000",
        border: "2px solid #000000",
        position: "relative"
      }}>
        {/* Branding header */}
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 8, marginBottom: 12 }}>
            <div style={{ width: 14, height: 14, background: "var(--primary)", borderRadius: "50%" }} />
            <span style={{ fontWeight: 900, fontSize: 18, letterSpacing: "-0.03em", textTransform: "uppercase" }}>
              CREATOR<span style={{ color: "var(--primary)" }}>OS</span>
            </span>
          </div>
          <h2 style={{ fontSize: 11, fontWeight: 900, fontFamily: "monospace", letterSpacing: "0.05em", color: "var(--muted)" }}>
            CREATE YOUR DEVELOPER ACCOUNT
          </h2>
        </div>

        {error && (
          <div style={{
            background: "#fee2e2",
            border: "2px solid #ef4444",
            padding: "10px 14px",
            fontSize: 12,
            color: "#b91c1c",
            fontWeight: 700,
            fontFamily: "monospace",
            marginBottom: 20
          }}>
            {error.toUpperCase()}
          </div>
        )}

        {/* STEP: REGISTRATION INPUT */}
        {step === "register" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            
            {/* Google OAuth SSO */}
            <button
              onClick={handleGoogleLogin}
              className="btn-outline"
              style={{
                width: "100%",
                justifyContent: "center",
                padding: "12px 0",
                fontSize: 12,
                gap: 8,
                background: "white",
                cursor: "pointer"
              }}>
              <span className="material-icons-outlined" style={{ fontSize: 18, color: "var(--primary)" }}>account_circle</span>
              SIGN UP WITH GOOGLE
            </button>

            <div style={{ display: "flex", alignItems: "center", margin: "8px 0" }}>
              <div style={{ flex: 1, height: 2, background: "#000000" }} />
              <span style={{ fontSize: 9, fontWeight: 900, fontFamily: "monospace", color: "var(--muted)", padding: "0 12px" }}>
                OR EMAIL ONBOARDING
              </span>
              <div style={{ flex: 1, height: 2, background: "#000000" }} />
            </div>

            <form onSubmit={handleRegister} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <div>
                <label style={{ fontSize: 11, fontWeight: 800, fontFamily: "monospace", color: "#000000", display: "block", marginBottom: 6 }}>
                  DEVELOPER USERNAME
                </label>
                <input
                  type="text"
                  className="input"
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  placeholder="e.g. williams_dev"
                  style={{ width: "100%" }}
                  required
                />
              </div>

              <div>
                <label style={{ fontSize: 11, fontWeight: 800, fontFamily: "monospace", color: "#000000", display: "block", marginBottom: 6 }}>
                  EMAIL ADDRESS
                </label>
                <input
                  type="email"
                  className="input"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="developer@creatoros.net"
                  style={{ width: "100%" }}
                  required
                />
              </div>

              <button type="submit" className="btn-primary" style={{ width: "100%", justifyContent: "center", padding: "12px 0", fontSize: 12, marginTop: 4 }}>
                CREATE ACCOUNT
              </button>
            </form>
          </div>
        )}

        {/* STEP: OTP CODE INPUT */}
        {step === "otp" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            <div style={{ textAlign: "center" }}>
              <p style={{ fontSize: 13, color: "var(--muted)", fontWeight: 500, lineHeight: 1.5 }}>
                We sent a 6-digit onboarding code to <br />
                <strong style={{ color: "#000000" }}>{email}</strong>.
              </p>
            </div>

            <form onSubmit={handleVerifyOTP} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <div>
                <label style={{ fontSize: 11, fontWeight: 800, fontFamily: "monospace", color: "#000000", display: "block", marginBottom: 6, textAlign: "center" }}>
                  ENTER VERIFICATION CODE
                </label>
                <input
                  type="text"
                  className="input"
                  value={code}
                  onChange={e => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  placeholder="000 000"
                  style={{
                    width: "100%",
                    textAlign: "center",
                    fontSize: 22,
                    fontWeight: 900,
                    letterSpacing: "0.2em",
                    fontFamily: "monospace"
                  }}
                  required
                />
              </div>

              <button type="submit" className="btn-primary" style={{ width: "100%", justifyContent: "center", padding: "12px 0", fontSize: 12 }}>
                CONFIRM & REGISTER
              </button>
            </form>

            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, fontFamily: "monospace", fontWeight: 700 }}>
              <button
                onClick={() => setStep("register")}
                style={{ background: "none", border: "none", cursor: "pointer", color: "var(--primary)", textDecoration: "underline" }}>
                ← CHANGE EMAIL
              </button>
              {countdown > 0 ? (
                <span style={{ color: "var(--muted)" }}>RESEND CODE IN {countdown}S</span>
              ) : (
                <button
                  onClick={handleRegister}
                  style={{ background: "none", border: "none", cursor: "pointer", color: "var(--primary)", textDecoration: "underline" }}>
                  RESEND CODE
                </button>
              )}
            </div>
          </div>
        )}

        {/* STEP: LOADING SPINNER */}
        {step === "loading" && (
          <div style={{
            padding: "40px 0",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 16,
            textAlign: "center"
          }}>
            <div style={{
              width: 32, height: 32,
              border: "4px solid #000000",
              borderTopColor: "var(--primary)",
              animation: "spin 1s linear infinite"
            }} />
            <div style={{ fontSize: 12, fontWeight: 900, fontFamily: "monospace" }}>
              CREATING ACCOUNT...
            </div>
          </div>
        )}

        <div style={{ marginTop: 32, textAlign: "center", fontSize: 11, fontWeight: 700, fontFamily: "monospace", borderTop: "2px solid #000000", paddingTop: 20 }}>
          <span style={{ color: "var(--muted)" }}>ALREADY SIGNED UP? </span>
          <a href="/login" style={{ color: "var(--primary)", textDecoration: "underline" }}>SIGN IN</a>
        </div>
      </div>

      <style>{`
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}
