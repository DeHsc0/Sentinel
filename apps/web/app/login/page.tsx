"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import bs58 from "bs58";
import { useWallet } from "@solana/wallet-adapter-react";
import { useWalletModal } from "@solana/wallet-adapter-react-ui";

const APP_DOMAIN = typeof window !== "undefined" ? window.location.host : "sentinel";
const APP_URI = typeof window !== "undefined" ? window.location.origin : "";
const NONCE_TTL_MS = 10 * 60 * 1000;

type Status =
  | "idle"
  | "connecting"
  | "requesting-nonce"
  | "awaiting-signature"
  | "verifying"
  | "done";

type AuthResponse = {
  message?: string;
  authenticated?: boolean;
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
  margin: 0,
};

const subtitle: CSSProperties = {
  fontSize: 14,
  lineHeight: "22px",
  color: "var(--foreground)",
  opacity: 0.65,
  margin: 0,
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

const steps: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: 8,
  margin: 0,
  padding: 0,
  listStyle: "none",
};

const step: CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: 10,
  fontSize: 13,
  lineHeight: "20px",
  opacity: 0.65,
};

const stepDot: CSSProperties = {
  width: 8,
  height: 8,
  borderRadius: "50%",
  border: "1px solid var(--foreground)",
  flexShrink: 0,
};

const stepDotActive: CSSProperties = {
  ...stepDot,
  background: "var(--foreground)",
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

const buttonSecondary: CSSProperties = {
  ...button,
  background: "transparent",
  color: "var(--foreground)",
  border: "1px solid color-mix(in srgb, var(--foreground) 20%, transparent)",
  height: 40,
  fontSize: 14,
};

const statusBase: CSSProperties = {
  fontSize: 13,
  lineHeight: "20px",
  minHeight: 20,
  margin: 0,
};

export default function LoginPage() {
  const { publicKey, signMessage, connect } = useWallet();
  const { setVisible } = useWalletModal();
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);
  const authRunId = useRef(0);

  const account = publicKey ? publicKey.toString() : null;

  const busy = status !== "idle" && status !== "done";

  useEffect(() => {
    if (status !== "done") return;
    const t = setTimeout(() => {
      window.location.href = "/app";
    }, 800);
    return () => clearTimeout(t);
  }, [status]);

  const authenticate = useCallback(
    async (address: string) => {
      const runId = ++authRunId.current;

      const fail = (msg: string) => {
        if (authRunId.current !== runId) return;
        setStatus("idle");
        setError(msg);
      };

      try {
        setStatus("requesting-nonce");

        const nonceRes = await fetch("/api/auth/nonce", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ address }),
        });

        if (!nonceRes.ok) return fail(`Could not get a nonce (status ${nonceRes.status}).`);
        const { nonce } = (await nonceRes.json()) as { nonce?: string };
        if (!nonce) return fail("Could not get a nonce.");
        if (!signMessage)
          return fail("This wallet does not support message signing.");

        const issuedAt = Date.now();

        const issuedAtDate = new Date(issuedAt).toISOString();
        const statement = "Sign in with Solana to Sentinel.";
        const message = [
          `${APP_DOMAIN} wants you to sign in with your Solana account:`,
          address,
          "",
          statement,
          "",
          `URI: ${APP_URI}`,
          "Version: 1",
          "Chain ID: solana:devnet",
          `Nonce: ${nonce}`,
          `Issued At: ${issuedAtDate}`,
          `Expiration Time: ${new Date(issuedAt + NONCE_TTL_MS).toISOString()}`,
        ].join("\n");

        setStatus("awaiting-signature");

        let rawSignature: Uint8Array | null = null;
        try {
          const encoded = new TextEncoder().encode(message);
          const result = await signMessage(encoded);
          rawSignature = new Uint8Array(result);
        } catch {
          return fail("Signature request was rejected or unsupported by this wallet.");
        }

        setStatus("verifying");

        const res = await fetch("/api/auth", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            address,
            message,
            signature: bs58.encode(rawSignature),
            nonce,
            username: address,
          }),
        });

        if (!res.ok) {
          const body = (await res.json().catch(() => null)) as AuthResponse | null;
          return fail(body?.message || `Login failed with status ${res.status}.`);
        }

        if (authRunId.current !== runId) return;
        setStatus("done");
      } catch {
        return fail("Authentication failed. Please try again.");
      }
    },
    [signMessage]
  );

  const onConnect = useCallback(() => {
    setError(null);
    setStatus("connecting");
    setVisible(true);
  }, [setVisible]);

  useEffect(() => {
    if (!account) return;
    setStatus("idle");
    authenticate(account);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [account]);

  const shortAddress = account
    ? `${account.slice(0, 4)}…${account.slice(-4)}`
    : null;

  const currentStep =
    status === "requesting-nonce" || status === "connecting"
      ? 0
      : status === "awaiting-signature"
        ? 1
        : status === "verifying"
          ? 2
          : status === "done"
            ? 3
            : -1;

  const stepLabels = ["Fetch nonce", "Sign message", "Verify & issue session"];

  const statusStyle: CSSProperties = error
    ? { ...statusBase, color: "#d0342c" }
    : status === "done"
      ? { ...statusBase, color: "#1a7f37" }
      : { ...statusBase, opacity: 0.65 };

  const statusText =
    error ??
    (status === "connecting"
      ? "Connecting wallet…"
      : status === "requesting-nonce"
        ? "Requesting nonce…"
        : status === "awaiting-signature"
          ? "Waiting for wallet signature…"
          : status === "verifying"
            ? "Verifying signature…"
            : status === "done"
              ? "Logged in. Redirecting…"
              : "");

  return (
    <main style={page}>
      <div style={card}>
        <h1 style={title}>Log in to Sentinel</h1>
        <p style={subtitle}>
          Connect your Solana wallet and sign a one-time message to continue.
        </p>

        {account && shortAddress && (
          <div style={address}>{shortAddress}</div>
        )}

        <ol style={steps}>
          {stepLabels.map((label, i) => (
            <li key={label} style={step}>
              <span
                style={
                  i === currentStep || currentStep > i ? stepDotActive : stepDot
                }
              />
              {label}
            </li>
          ))}
        </ol>

        <p style={statusStyle}>{statusText}</p>

        <div style={actions}>
          {!account ? (
            <button
              style={busy ? buttonDisabled : button}
              onClick={onConnect}
              disabled={busy}
            >
              Connect Wallet
            </button>
          ) : (
            <>
              <button
                style={busy ? buttonDisabled : button}
                onClick={() => authenticate(account)}
                disabled={busy}
              >
                {status === "done" ? "Logged in" : "Sign In"}
              </button>
              <button
                style={buttonSecondary}
                onClick={() => {
                  setError(null);
                  setStatus("idle");
                  connect().catch(() => {});
                  setVisible(true);
                }}
              >
                Switch Wallet
              </button>
            </>
          )}
        </div>
      </div>
    </main>
  );
}
