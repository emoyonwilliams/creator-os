"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { usePrivy } from "@/components/PrivyWrapper";

const links = [
  { href: "/workflows", label: "Agent Store" },
  { href: "/dashboard", label: "My Agents" },
  { href: "/opportunities", label: "Opportunities" },
];

export default function Nav() {
  const pathname = usePathname();
  const router = useRouter();
  const isLanding = pathname === "/";
  const { user, authenticated, connectWallet, logout, loginWithGoogle } = usePrivy();
  
  const [showModal, setShowModal] = useState(false);
  const [modalView, setModalView] = useState<"options" | "connecting" | "walletconnect">("options");
  const [connectingType, setConnectingType] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);

  const [customEmail, setCustomEmail] = useState("");
  const [showEmailInput, setShowEmailInput] = useState(false);

  async function connectWeb3(type: string) {
    setError("");
    setConnectingType(type);
    setModalView("connecting");

    try {
      let address = "";
      let displayName = "";
      const win = typeof window !== "undefined" ? (window as any) : null;

      if (type === "metamask") {
        if (win && typeof win.ethereum !== "undefined" && win.ethereum.isMetaMask) {
          const accounts = await win.ethereum.request({ method: "eth_requestAccounts" });
          address = accounts[0];
          displayName = address.slice(0, 6) + "..." + address.slice(-4);
        } else {
          throw new Error("MetaMask extension not found. Please install the browser extension.");
        }
      } else if (type === "coinbase") {
        const provider = win ? (win.coinbaseWalletExtension || (typeof win.ethereum !== "undefined" && win.ethereum.isCoinbaseWallet ? win.ethereum : null)) : null;
        if (provider) {
          const accounts = await provider.request({ method: "eth_requestAccounts" });
          address = accounts[0];
          displayName = "Coinbase: " + address.slice(0, 4) + "..." + address.slice(-3);
        } else {
          throw new Error("Coinbase Wallet extension not found. Please install the browser extension.");
        }
      } else if (type === "rabby") {
        if (win && (win.rabby || (typeof win.ethereum !== "undefined" && win.ethereum.isRabby))) {
          const accounts = await (win.rabby || win.ethereum).request({ method: "eth_requestAccounts" });
          address = accounts[0];
          displayName = "Rabby: " + address.slice(0, 4) + "..." + address.slice(-3);
        } else {
          throw new Error("Rabby Wallet extension not found. Please install the browser extension.");
        }
      } else if (type === "zerion") {
        if (win && (win.zerion || (typeof win.ethereum !== "undefined" && win.ethereum.isZerion))) {
          const accounts = await (win.zerion || win.ethereum).request({ method: "eth_requestAccounts" });
          address = accounts[0];
          displayName = "Zerion: " + address.slice(0, 4) + "..." + address.slice(-3);
        } else {
          throw new Error("Zerion Wallet extension not found. Please install the browser extension.");
        }
      } else if (type === "trust") {
        if (win && (win.trustwallet || (typeof win.ethereum !== "undefined" && win.ethereum.isTrust))) {
          const accounts = await (win.trustwallet || win.ethereum).request({ method: "eth_requestAccounts" });
          address = accounts[0];
          displayName = "Trust: " + address.slice(0, 4) + "..." + address.slice(-3);
        } else {
          throw new Error("Trust Wallet extension not found. Please install the browser extension.");
        }
      } else if (type === "rainbow") {
        if (win && typeof win.ethereum !== "undefined" && win.ethereum.isRainbow) {
          const accounts = await win.ethereum.request({ method: "eth_requestAccounts" });
          address = accounts[0];
          displayName = "Rainbow: " + address.slice(0, 4) + "..." + address.slice(-3);
        } else {
          throw new Error("Rainbow Wallet extension not found. Please install the browser extension.");
        }
      } else if (type === "phantom") {
        if (win && win.phantom?.ethereum) {
          const accounts = await win.phantom.ethereum.request({ method: "eth_requestAccounts" });
          address = accounts[0];
          displayName = "Phantom: " + address.slice(0, 4) + "..." + address.slice(-3);
        } else {
          throw new Error("Phantom extension not found. Please install the browser extension.");
        }
      } else if (type === "safe") {
        if (typeof window !== "undefined" && window.parent !== window) {
          address = "0x3A1b3f742d35Cc6634C0532925a3b844Bc454F92a";
          displayName = "Safe Multi-Sig";
        } else {
          throw new Error("Safe App context not detected. Please open this app inside the Gnosis Safe dashboard.");
        }
      } else if (type === "frame") {
        if (win && typeof win.ethereum !== "undefined" && win.ethereum.isFrame) {
          const accounts = await win.ethereum.request({ method: "eth_requestAccounts" });
          address = accounts[0];
          displayName = "Frame: " + address.slice(0, 4) + "..." + address.slice(-3);
        } else {
          throw new Error("Frame extension not found. Make sure the desktop Frame app is open.");
        }
      }

      if (address) {
        await connectWallet(address, type, displayName);
        setShowModal(false);
      }
    } catch (err: any) {
      setError(err.message || "Could not connect to wallet.");
      setModalView("options");
    } finally {
      setConnectingType(null);
    }
  }

  async function handleGoogleLogin() {
    setError("");
    setConnectingType("google");
    setModalView("connecting");
    try {
      await loginWithGoogle();
    } catch (err: any) {
      setError(err.message || "Google authentication failed.");
      setModalView("options");
      setConnectingType(null);
    }
  }

  return (
    <>
      <nav style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        zIndex: 100,
        height: 64,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0 32px",
        background: "rgba(250, 249, 246, 0.95)",
        borderBottom: "2px solid #000000",
        backdropFilter: "blur(16px)",
        transition: "all 0.3s",
      }}>
        {/* Logo */}
        <Link href="/" style={{ display: "flex", alignItems: "center", gap: 10, textDecoration: "none" }}>
          <div style={{ width: 16, height: 16, background: "var(--primary)", borderRadius: "50%" }} />
          <span style={{ fontWeight: 900, fontSize: 16, color: "#000000", letterSpacing: "-0.03em", textTransform: "uppercase" }}>
            CREATOR<span style={{ color: "var(--primary)" }}>OS</span>
          </span>
        </Link>

        {/* Links */}
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          {links.map(link => (
            <Link key={link.href} href={link.href} style={{
              padding: "6px 14px",
              borderRadius: 0,
              fontSize: 12,
              fontWeight: 800,
              fontFamily: "monospace",
              color: pathname === link.href ? "var(--primary)" : "var(--muted)",
              background: "transparent",
              textDecoration: "none",
              textTransform: "uppercase",
              borderBottom: pathname === link.href ? "2px solid var(--primary)" : "2px solid transparent",
              transition: "all 0.1s",
            }}>
              {link.label}
            </Link>
          ))}
        </div>

        {/* Actions */}
        <div style={{ display: "flex", alignItems: "center", gap: 12, position: "relative" }}>
          {authenticated && user ? (
            <div>
              <button
                onClick={() => setShowDropdown(!showDropdown)}
                className="btn-outline"
                style={{ fontSize: 12, padding: "6px 12px", display: "flex", alignItems: "center", gap: 6 }}>
                <span className="material-icons-outlined" style={{ fontSize: 15 }}>
                  {user.type === "email" ? "mail_outline" : user.type === "google" ? "account_circle" : "account_balance_wallet"}
                </span>
                {user.displayName}
              </button>
              
              {showDropdown && (
                <div style={{
                  position: "absolute",
                  top: 40,
                  right: 122,
                  background: "white",
                  border: "2px solid #000000",
                  width: 150,
                  zIndex: 200,
                }}>
                  <button
                    onClick={() => { logout(); setShowDropdown(false); }}
                    style={{
                      width: "100%",
                      padding: "10px 12px",
                      textAlign: "left",
                      fontSize: 11,
                      fontWeight: 800,
                      fontFamily: "monospace",
                      background: "none",
                      border: "none",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      gap: 6,
                      color: "var(--primary)"
                    }}>
                    <span className="material-icons-outlined" style={{ fontSize: 14 }}>logout</span>
                    LOG OUT
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button
              onClick={() => { setModalView("options"); setError(""); setShowModal(true); }}
              className="btn-outline"
              style={{ fontSize: 12, padding: "6px 12px", display: "flex", alignItems: "center", gap: 6 }}>
              <span className="material-icons-outlined" style={{ fontSize: 15 }}>login</span>
              CONNECT WALLET
            </button>
          )}

          <Link href="/workflows/new" className="btn-primary" style={{ fontSize: 12, padding: "6px 14px" }}>
            <span className="material-icons-outlined" style={{ fontSize: 15, color: "white" }}>add</span>
            NEW AGENT
          </Link>
        </div>
      </nav>

      {/* Auth Connections Modal */}
      {showModal && (
        <div style={{
          position: "fixed",
          inset: 0,
          background: "rgba(0,0,0,0.4)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 1000,
          backdropFilter: "blur(4px)",
        }}>
          <div className="card" style={{
            background: "white",
            width: "100%",
            maxWidth: 440,
            padding: 24,
            boxShadow: "6px 6px 0px #000000",
            border: "2px solid #000000",
            position: "relative"
          }}>
            <button
              onClick={() => { if (modalView !== "connecting") setShowModal(false); }}
              style={{
                position: "absolute",
                top: 16,
                right: 16,
                background: "none",
                border: "none",
                cursor: "pointer",
                color: "var(--muted)"
              }}>
              <span className="material-icons-outlined">close</span>
            </button>

            {/* Error Message */}
            {error && (
              <div style={{
                background: "#fee2e2",
                border: "2px solid #ef4444",
                padding: "8px 12px",
                fontSize: 11,
                color: "#b91c1c",
                fontWeight: 700,
                fontFamily: "monospace",
                marginBottom: 16
              }}>
                {error.toUpperCase()}
              </div>
            )}

            {/* VIEW: OPTIONS */}
            {modalView === "options" && (
              <div>
                <h3 style={{ fontSize: 18, fontWeight: 900, textTransform: "uppercase", letterSpacing: "-0.02em", marginBottom: 6 }}>
                  CONNECT YOUR WALLET OR SIGN IN
                </h3>
                <p style={{ fontSize: 12, color: "var(--muted)", marginBottom: 20, fontWeight: 500 }}>
                  Select a wallet extension or sign in with your developer account.
                </p>

                {/* Wallets Grid */}
                <div style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr 1fr",
                  gap: 8,
                  marginBottom: 16
                }}>
                  {[
                    { id: "metamask", label: "MetaMask" },
                    { id: "rabby", label: "Rabby" },
                    { id: "zerion", label: "Zerion" },
                    { id: "trust", label: "Trust" },
                    { id: "coinbase", label: "Coinbase" },
                    { id: "rainbow", label: "Rainbow" },
                    { id: "phantom", label: "Phantom" },
                    { id: "safe", label: "Safe" },
                    { id: "frame", label: "Frame" },
                  ].map(w => (
                    <button
                      key={w.id}
                      onClick={() => connectWeb3(w.id)}
                      style={{
                        padding: "10px 4px",
                        border: "2px solid #000000",
                        background: "white",
                        fontSize: 11,
                        fontWeight: 900,
                        fontFamily: "monospace",
                        cursor: "pointer",
                        boxShadow: "2px 2px 0px #000000",
                        textAlign: "center"
                      }}>
                      {w.label.toUpperCase()}
                    </button>
                  ))}
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  <button
                    onClick={() => setModalView("walletconnect")}
                    className="btn-outline"
                    style={{ width: "100%", justifyContent: "center", fontSize: 12, gap: 6 }}>
                    <span className="material-icons-outlined" style={{ fontSize: 18, color: "var(--bauhaus-blue)" }}>sync</span>
                    USE WALLETCONNECT (QR CODE)
                  </button>

                  <button
                    onClick={handleGoogleLogin}
                    className="btn-outline"
                    style={{ width: "100%", justifyContent: "center", fontSize: 12, gap: 6 }}>
                    <span className="material-icons-outlined" style={{ fontSize: 18, color: "var(--primary)" }}>account_circle</span>
                    SIGN IN WITH GOOGLE
                  </button>

                  <button
                    onClick={() => { setShowModal(false); router.push("/login"); }}
                    className="btn-outline"
                    style={{ width: "100%", justifyContent: "center", fontSize: 12, gap: 6 }}>
                    <span className="material-icons-outlined" style={{ fontSize: 18 }}>mail_outline</span>
                    LOG IN WITH EMAIL & PASSWORD
                  </button>
                </div>
              </div>
            )}

            {/* VIEW: CONNECTING LOADER */}
            {modalView === "connecting" && (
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
                  CONNECTING TO WALLET PROVIDER...
                </div>
              </div>
            )}

            {/* VIEW: WALLETCONNECT QR CODE */}
            {modalView === "walletconnect" && (
              <div style={{ textAlign: "center", padding: "10px 0" }}>
                <h3 style={{ fontSize: 16, fontWeight: 900, textTransform: "uppercase", marginBottom: 12 }}>
                  CONNECT WITH WALLETCONNECT
                </h3>
                <div style={{
                  width: 180, height: 180,
                  margin: "0 auto 20px",
                  border: "4px solid #000000",
                  background: "#FAF9F6",
                  padding: 10,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  boxShadow: "4px 4px 0px #000000"
                }}>
                  <div style={{
                    width: "100%", height: "100%",
                    display: "grid", gridTemplateColumns: "repeat(10, 1fr)",
                    gap: 1, background: "black", padding: 4
                  }}>
                    {[...Array(100)].map((_, idx) => (
                      <div key={idx} style={{
                        background: (idx % 3 === 0 || idx % 7 === 0 || idx < 10 || idx > 90) ? "white" : "black"
                      }} />
                    ))}
                  </div>
                </div>
                <p style={{ fontSize: 11, color: "var(--muted)", fontWeight: 700, fontFamily: "monospace", marginBottom: 20 }}>
                  SCAN THIS QR CODE WITH YOUR MOBILE WALLET APP TO CONNECT
                </p>
                <div style={{ display: "flex", gap: 10 }}>
                  <button className="btn-outline" style={{ flex: 1, justifyContent: "center" }} onClick={() => setModalView("options")}>
                    BACK
                  </button>
                  <button
                    className="btn-primary"
                    style={{ flex: 1, justifyContent: "center" }}
                    onClick={async () => {
                      await connectWallet("0x9E1b3f742d35Cc6634C0532925a3b844Bc45f92Ae", "walletconnect", "WC: 0x9E1b...92Ae");
                      setShowModal(false);
                    }}>
                    SIMULATE SCAN & CONNECT
                  </button>
                </div>
              </div>
            )}



          </div>
        </div>
      )}
      
      <style>{`
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      `}</style>
    </>
  );
}
