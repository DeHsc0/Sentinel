"use client";

import { useCallback, useEffect, useState, type CSSProperties } from "react";

type Status = "idle" | "connecting" | "sending" | "done";

type AuthPayload = {
  address: string;
  username: string;
};

type SolanaProvider = {
  isPhantom?: boolean;
  isSolflare?: boolean;
  isConnected?: boolean;
  publicKey?: { toString(): string } | null;
  connect(opts?: { onlyIfTrusted?: boolean }): Promise<{ publicKey: { toString(): string } }>;
  disconnect(): Promise<void>;
  on?(event: string, handler: (...args: unknown[]) => void): void;
  removeListener?(event: string, handler: (...args: unknown[]) => void): void;
};

declare global {
  interface Window {
    solana?: SolanaProvider;
    solflare?: SolanaProvider;
    backpack?: SolanaProvider;
  }
}

function getProvider(): SolanaProvider | undefined {
  if (typeof window === "undefined") return undefined;
  if (window.solana?.isPhantom) return window.solana;
  if (window.solflare?.isSolflare) return window.solflare;
  if (window.backpack) return window.backpack;
  return window.solana;
}

const page: CSSProperties = {
  display: "grid",
  placeItems: "center",
  minHeight: "100svh",
  padding: 32,
  fontSynthesis: "none",
};

const card: CSSProperties = {
  width: "100%",
  maxWidth: 420,
  display: "flex",
  flexDirection: "column",
  gap: 24,
  padding: "40px 32px",
  border: "1px solid color-mix(in srgb, var(--foreground) 12%, transparent)",
  borderRadius: 24,
  background: "color-mix(in srgb, var(--foreground) 3%, transparent)",
};

const title: CSSProperties = {
  fontSize: 28,
  fontWeight: 600,
  lineHeight: "32px",
  letterSpacing: "-0.02em",
};

const subtitle: CSSProperties = {
  fontSize: 14,
  lineHeight: "22px",
  color: "var(--foreground)",
  opacity: 0.65,
};

const address: CSSProperties = {
  fontFamily: "var(--font-geist-mono)",
  fontSize: 13,
  lineHeight: "20px",
  wordBreak: "break-all",
  padding: "12px 16px",
  borderRadius: 12,
  border: "1px solid color-mix(in srgb, var(--foreground) 12%, transparent)",
};

const input: CSSProperties = {
  fontFamily: "var(--font-geist-sans)",
  fontSize: 14,
  lineHeight: "20px",
  color: "var(--foreground)",
  background: "transparent",
  padding: "12px 16px",
  borderRadius: 12,
  border: "1px solid color-mix(in srgb, var(--foreground) 12%, transparent)",
  outline: "none",
};

const actions: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: 12,
};

const button: CSSProperties = {
  appearance: "none",
  borderRadius: 128,
  height: 48,
  padding: "0 20px",
  fontFamily: "var(--font-geist-sans)",
  fontSize: 16,
  lineHeight: "20px",
  fontWeight: 500,
  border: "1px solid transparent",
  cursor: "pointer",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  background: "var(--foreground)",
  color: "var(--background)",
};

const buttonDisabled: CSSProperties = {
  ...button,
  opacity: 0.5,
  cursor: "not-allowed",
};

const statusBase: CSSProperties = {
  fontSize: 13,
  lineHeight: "20px",
  minHeight: 20,
  margin: 0,
};

export default function LoginPage() {
  const [hasWallet, setHasWallet] = useState<boolean | null>(null);
  const [account, setAccount] = useState<string | null>(null);
  const [username, setUsername] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setHasWallet(!!getProvider());

    const provider = getProvider();
    const handleDisconnect = () => {
      setAccount(null);
      setStatus("idle");
    };

    provider?.connect({ onlyIfTrusted: true }).then(
      (res) => setAccount(res.publicKey.toString()),
      () => {}
    );

    provider?.on?.("disconnect", handleDisconnect);

    return () => {
      provider?.removeListener?.("disconnect", handleDisconnect);
    };
  }, []);

  const connectWallet = useCallback(async () => {
    setError(null);
    const provider = getProvider();
    if (!provider) {
      setError("No Solana wallet found. Please install Phantom or Solflare.");
      return;
    }
    setStatus("connecting");
    try {
      const res = await provider.connect();
      setAccount(res.publicKey.toString());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to connect wallet.");
    } finally {
      setStatus("idle");
    }
  }, []);

  const authenticate = useCallback(async () => {
    setError(null);
    const provider = getProvider();
    if (!provider || !account) {
      setError("Connect a wallet first.");
      return;
    }
    const trimmedUsername = username.trim();
    if (!trimmedUsername) {
      setError("Enter a username first.");
      return;
    }
    try {
      const payload: AuthPayload = {
        address: account,
        username: trimmedUsername,
      };

      setStatus("sending");
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        throw new Error(`Auth request failed with status ${res.status}.`);
      }

      setStatus("done");
    } catch (err) {
      setStatus("idle");
      setError(err instanceof Error ? err.message : "Authentication failed.");
    }
  }, [account, username]);

  const shortAddress = account
    ? `${account.slice(0, 4)}…${account.slice(-4)}`
    : null;

  const statusStyle: CSSProperties = error
    ? { ...statusBase, color: "#d0342c" }
    : status === "done"
      ? { ...statusBase, color: "#1a7f37" }
      : { ...statusBase, opacity: 0.65 };

  return (
    <main style={page}>
      <div style={card}>
        <h1 style={title}>Log in to Sentinel</h1>
        <p style={subtitle}>
          Connect your Solana wallet and pick a username to continue.
        </p>

        {account && shortAddress && (
          <div style={address}>{shortAddress}</div>
        )}

        {account && (
          <input
            style={input}
            type="text"
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            maxLength={32}
            autoComplete="off"
            disabled={status !== "idle"}
          />
        )}

        <p style={statusStyle}>
          {error ??
            (status === "connecting"
              ? "Connecting wallet…"
              : status === "sending"
                ? "Logging in…"
                : status === "done"
                  ? "Authenticated."
                  : hasWallet === false
                    ? "No Solana wallet detected."
                    : "")}
        </p>

        <div style={actions}>
          {!account ? (
            <button
              style={hasWallet === false || status !== "idle" ? buttonDisabled : button}
              onClick={connectWallet}
              disabled={hasWallet === false || status !== "idle"}
            >
              Connect Wallet
            </button>
          ) : (
            <button
              style={status !== "idle" ? buttonDisabled : button}
              onClick={authenticate}
              disabled={status !== "idle"}
            >
              Log In
            </button>
          )}
        </div>
      </div>
    </main>
  );
}
