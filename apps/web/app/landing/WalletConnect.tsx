"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useWallet } from "@solana/wallet-adapter-react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { motion, AnimatePresence } from "motion/react";
import { ChevronRight, ShieldCheck } from "lucide-react";
import { t } from "./tokens";
import { Btn } from "./primitives";

function truncateAddress(address: string): string {
  return `${address.slice(0, 4)}…${address.slice(-4)}`;
}

export function truncateAddr(address: string): string {
  return truncateAddress(address);
}

const dialogContent: React.CSSProperties = {
  position: "fixed",
  zIndex: 91,
  top: "50%",
  left: "50%",
  transform: "translate(-50%, -50%)",
  width: "min(400px, calc(100vw - 32px))",
  background: t.color.surface,
  border: `1px solid ${t.color.hairlineStrong}`,
  borderRadius: t.radius.xl,
  padding: t.space.xl,
  outline: "none",
};

export function WalletConnect({
  size = "md",
  className,
}: {
  size?: "md" | "lg";
  className?: string;
}) {
  const router = useRouter();
  const { wallets, wallet, select, connect, connecting, connected, publicKey, disconnect } =
    useWallet();
  const [open, setOpen] = React.useState(false);
  const [pendingWallet, setPendingWallet] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!connected || !publicKey) return;
    setOpen(false);
    // Connecting proves wallet ownership but not a session: the sign-message
    // login flow completes on /login, which then routes into the app.
    router.push("/login");
  }, [connected, publicKey, router]);

  const chooseWallet = React.useCallback(
    async (name: string) => {
      setError(null);
      if (name === wallet?.adapter.name) {
        try {
          await connect();
        } catch (err) {
          setError(err instanceof Error ? err.message : "Could not connect to the wallet.");
        }
        return;
      }
      setPendingWallet(name);
      select(name as Parameters<typeof select>[0]);
    },
    [wallet, select, connect]
  );

  React.useEffect(() => {
    if (!pendingWallet || !wallet || connecting) return;
    let cancelled = false;
    (async () => {
      try {
        await connect();
        if (!cancelled) setPendingWallet(null);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Could not connect to the wallet.");
          setPendingWallet(null);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [pendingWallet, wallet, connecting, connect]);

  const sortedWallets = React.useMemo(() => {
    const ready = (state: unknown) =>
      state === "Installed" ? 0 : state === "Loadable" ? 1 : 2;
    return [...wallets].sort(
      (a, b) => ready(a.readyState) - ready(b.readyState) || a.adapter.name.localeCompare(b.adapter.name)
    );
  }, [wallets]);

  if (publicKey) {
    return (
      <Btn
        href="/app"
        size={size}
        style={{
          fontFamily: t.font.mono,
          fontSize: 13,
          gap: t.space.sm,
        }}
      >
        {truncateAddress(publicKey.toBase58())}
        <ChevronRight size={14} strokeWidth={2} />
      </Btn>
    );
  }

  return (
    <DialogPrimitive.Root open={open} onOpenChange={setOpen}>
      <DialogPrimitive.Trigger asChild>
        <Btn size={size} className={className}>
          Connect Wallet
        </Btn>
      </DialogPrimitive.Trigger>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 90,
            background: "rgba(7,8,6,0.72)",
            backdropFilter: "blur(4px)",
          }}
        />
        <DialogPrimitive.Content style={dialogContent} aria-label="Connect a Solana wallet">
          <DialogPrimitive.Title
            style={{
              margin: 0,
              fontFamily: t.font.display,
              fontSize: 18,
              fontWeight: 620,
              letterSpacing: "-0.02em",
              color: t.color.text,
            }}
          >
            Connect a wallet
          </DialogPrimitive.Title>
          <DialogPrimitive.Description
            style={{
              margin: `0 0 ${t.space.base}px`,
              fontFamily: t.font.body,
              fontSize: 13,
              lineHeight: 1.5,
              color: t.color.textMuted,
            }}
          >
            Login is by wallet. Sentinel never takes custody of keys or funds.
          </DialogPrimitive.Description>

          <div style={{ display: "flex", flexDirection: "column", gap: t.space.sm }}>
            {sortedWallets.map((w) => {
              const ready = w.readyState === "Installed" || w.readyState === "Loadable";
              const busy = connecting && (pendingWallet === w.adapter.name || wallet?.adapter.name === w.adapter.name);
              return (
                <button
                  key={w.adapter.name}
                  onClick={() => void chooseWallet(w.adapter.name)}
                  disabled={connecting}
                  style={{
                    appearance: "none",
                    display: "flex",
                    alignItems: "center",
                    gap: t.space.md,
                    width: "100%",
                    padding: "12px 14px",
                    background: t.color.surface2,
                    border: `1px solid ${t.color.hairlineStrong}`,
                    borderRadius: t.radius.md,
                    color: t.color.text,
                    fontFamily: t.font.body,
                    fontSize: 14,
                    fontWeight: 500,
                    cursor: connecting ? "wait" : "pointer",
                    textAlign: "left",
                  }}
                >
                  <img src={w.adapter.icon} alt="" width={26} height={26} style={{ borderRadius: 6 }} />
                  <span style={{ flex: 1 }}>{w.adapter.name}</span>
                  {busy ? (
                    <span style={{ fontFamily: t.font.mono, fontSize: 11, color: t.color.textDim }}>connecting…</span>
                  ) : (
                    <span
                      style={{
                        fontFamily: t.font.mono,
                        fontSize: 10.5,
                        letterSpacing: "0.04em",
                        color: ready ? t.color.pass : t.color.textDim,
                      }}
                    >
                      {ready ? "DETECTED" : "NOT INSTALLED"}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <AnimatePresence>
            {error && (
              <motion.p
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                role="alert"
                style={{
                  margin: `${t.space.md}px 0 0`,
                  fontFamily: t.font.body,
                  fontSize: 13,
                  lineHeight: 1.5,
                  color: t.color.risk,
                }}
              >
                {error}
              </motion.p>
            )}
          </AnimatePresence>

          <div
            style={{
              marginTop: t.space.lg,
              paddingTop: t.space.lg,
              borderTop: `1px solid ${t.color.hairline}`,
              display: "flex",
              alignItems: "center",
              gap: t.space.sm,
              fontFamily: t.font.body,
              fontSize: 12,
              color: t.color.textDim,
            }}
          >
            <ShieldCheck size={14} strokeWidth={1.75} style={{ color: t.color.pass, flexShrink: 0 }} />
            Every fund-moving action still requires your signature.
          </div>

          {wallet && (
            <div style={{ marginTop: t.space.md }}>
              <button
                onClick={() => void disconnect()}
                style={{
                  appearance: "none",
                  background: "transparent",
                  border: "none",
                  color: t.color.textDim,
                  fontFamily: t.font.mono,
                  fontSize: 12,
                  cursor: "pointer",
                  padding: 0,
                }}
              >
                Disconnect current wallet session
              </button>
            </div>
          )}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
