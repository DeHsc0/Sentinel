"use client";

import { useCallback, useEffect, useState, type CSSProperties } from "react";
import { useWallet } from "@solana/wallet-adapter-react";
import { useWalletModal } from "@solana/wallet-adapter-react-ui";

type Status = "idle" | "connecting" | "sending" | "done";

type AuthPayload = {
  address: string;
  username: string;
};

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
  const { publicKey } = useWallet();
  const { setVisible } = useWalletModal();
  const [username, setUsername] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);

  const account = publicKey ? publicKey.toString() : null;

  const connectWallet = useCallback(() => {
    setError(null);
    setVisible(true);
  }, [setVisible]);

  const authenticate = useCallback(async () => {
    setError(null);
    if (!account) {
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
                  : "")}
        </p>

        <div style={actions}>
          {!account ? (
            <button
              style={status !== "idle" ? buttonDisabled : button}
              onClick={connectWallet}
              disabled={status !== "idle"}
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
