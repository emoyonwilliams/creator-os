"use client";
import React, { createContext, useContext, useState, useEffect } from "react";
import { useRouter } from "next/navigation";

export interface PrivyUser {
  id: string;
  email?: { address: string };
  wallet?: { address: string };
  displayName: string;
  type: "email" | "google" | "web3" | "walletconnect";
}

interface PrivyContextType {
  authenticated: boolean;
  user: PrivyUser | null;
  loginWithEmail: (email: string) => Promise<void>;
  verifyOTP: (email: string, code: string) => Promise<void>;
  loginWithGoogle: (email?: string) => Promise<void>;
  connectWallet: (address: string, walletType: string, displayName: string) => Promise<void>;
  logout: () => void;
  loading: boolean;
}

const PrivyContext = createContext<PrivyContextType | null>(null);

export function usePrivy() {
  const context = useContext(PrivyContext);
  if (!context) throw new Error("usePrivy must be used within a PrivyProvider");
  return context;
}

export default function PrivyWrapper({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<PrivyUser | null>(null);
  const [authenticated, setAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function checkSession() {
      // 1. Check for Google OAuth success redirect parameters in the URL
      const params = new URLSearchParams(window.location.search);
      if (params.get("oauth_success") === "true") {
        const email = params.get("email") || "";
        const address = params.get("address") || "";
        const displayName = params.get("displayName") || "";

        if (address) {
          const walletInfo = { address, type: "google", displayName };
          localStorage.setItem("creator_os_wallet", JSON.stringify(walletInfo));
          window.dispatchEvent(new Event("wallet-update"));

          setUser({
            id: `privy_${email}`,
            email: { address: email },
            wallet: { address },
            displayName,
            type: "google"
          });
          setAuthenticated(true);
          setLoading(false);

          // Clear query parameters from URL without reloading
          const cleanUrl = window.location.pathname;
          window.history.replaceState({}, document.title, cleanUrl);
          return;
        }
      }

      // 2. Query the server to see if a valid JWT cookie is active
      try {
        const res = await fetch("/api/auth/session");
        const data = await res.json();
        if (data.authenticated) {
          const u = data.user;
          setUser({
            id: `privy_${u.email}`,
            email: { address: u.email },
            wallet: { address: u.walletAddress },
            displayName: u.displayName,
            type: u.email.includes("@") ? "google" : "email"
          });
          setAuthenticated(true);
          setLoading(false);
          return;
        }
      } catch (e) {
        console.error("Failed to fetch session:", e);
      }

      // 3. Fallback: Restore pure client-side browser wallets (MetaMask, etc.) from localStorage
      const raw = localStorage.getItem("creator_os_wallet");
      if (raw) {
        try {
          const parsed = JSON.parse(raw);
          // Only restore if it is NOT a Google or Email OTP type (as those require cookie sessions)
          if (parsed.type !== "google" && parsed.type !== "email") {
            setUser({
              id: `privy_${parsed.address}`,
              wallet: { address: parsed.address },
              displayName: parsed.displayName || parsed.address.slice(0, 6) + "...",
              type: parsed.type,
            });
            setAuthenticated(true);
          } else {
            // Wiped if cookie expired but localStorage remains
            localStorage.removeItem("creator_os_wallet");
          }
        } catch {
          localStorage.removeItem("creator_os_wallet");
        }
      }
      setLoading(false);
    }

    checkSession();
  }, []);

  async function loginWithEmail(email: string) {
    const res = await fetch("/api/auth/otp/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    if (!res.ok) {
      const data = await res.json();
      throw new Error(data.error || "Failed to send verification code.");
    }
  }

  async function verifyOTP(email: string, code: string) {
    const res = await fetch("/api/auth/otp/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, code }),
    });
    if (!res.ok) {
      const data = await res.json();
      throw new Error(data.error || "Invalid verification code.");
    }
    const data = await res.json();

    const walletInfo = {
      address: data.user.walletAddress,
      type: "email",
      displayName: data.user.displayName
    };
    localStorage.setItem("creator_os_wallet", JSON.stringify(walletInfo));
    window.dispatchEvent(new Event("wallet-update"));

    setUser({
      id: `privy_${email.trim()}`,
      email: { address: email.trim() },
      wallet: { address: data.user.walletAddress },
      displayName: walletInfo.displayName,
      type: "email"
    });
    setAuthenticated(true);
  }

  async function loginWithGoogle() {
    const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
    if (!clientId) {
      throw new Error("Google Client ID is not configured.");
    }
    const redirectUri = `${window.location.origin}/api/auth/callback`;
    const url = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${clientId}&redirect_uri=${encodeURIComponent(
      redirectUri
    )}&response_type=code&scope=openid%20email%20profile`;
    window.location.href = url;
  }

  async function connectWallet(address: string, walletType: string, displayName: string) {
    const walletInfo = { address, type: walletType, displayName };
    localStorage.setItem("creator_os_wallet", JSON.stringify(walletInfo));
    window.dispatchEvent(new Event("wallet-update"));

    setUser({
      id: `privy_${address}`,
      wallet: { address },
      displayName,
      type: walletType as any
    });
    setAuthenticated(true);
  }

  function logout() {
    localStorage.removeItem("creator_os_wallet");
    window.dispatchEvent(new Event("wallet-update"));
    setUser(null);
    setAuthenticated(false);
    fetch("/api/auth/logout", { method: "POST" }).catch((e) => {
      console.error("Failed to clear session cookie:", e);
    });
    router.push("/login");
  }

  return (
    <PrivyContext.Provider value={{ authenticated, user, loginWithEmail, verifyOTP, loginWithGoogle, connectWallet, logout, loading }}>
      {children}
    </PrivyContext.Provider>
  );
}
