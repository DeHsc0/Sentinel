"use client";

import * as React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { usePathname, useRouter } from "next/navigation";
import { useWallet } from "@solana/wallet-adapter-react";
import { Toaster } from "sonner";
import { X } from "lucide-react";
import { t, app } from "../../landing/tokens";
import { Logo } from "../../landing/Logo";
import { WalletConnect } from "../../landing/WalletConnect";
import { Sidebar, MobileNavDrawer } from "./Sidebar";
import { AlertsPanel } from "./AlertsPanel";
import { CommandPalette, ShortcutsDialog } from "./CommandPalette";
import { useUi } from "../stores/ui";
import { useAlerts } from "../lib/query";
import { API_MODE } from "../api";
import { authenticateWithWallet, type AuthProgress } from "../lib/auth";

const globalCss = `
  [data-sentinel-app] { height: 100%; }
  [data-sentinel-app] :focus-visible { outline: 2px dashed ${t.color.accent}; outline-offset: 2px; }
  [data-sentinel-app] ::selection { background: ${t.color.accentSoft}; color: ${t.color.text}; }
  [data-sentinel-app] textarea::placeholder, [data-sentinel-app] input::placeholder { color: ${t.color.textDim}; }
  [data-sentinel-app] .sentinel-scroll::-webkit-scrollbar { width: 8px; height: 8px; }
  [data-sentinel-app] .sentinel-scroll::-webkit-scrollbar-thumb { background: ${t.color.hairlineStrong}; border-radius: 999px; }
  [data-sentinel-app] .sentinel-scroll::-webkit-scrollbar-track { background: transparent; }
  [data-sentinel-app] .sentinel-convo-row .sentinel-row-menu { opacity: 0; }
  [data-sentinel-app] .sentinel-convo-row:hover .sentinel-row-menu,
  [data-sentinel-app] .sentinel-convo-row:focus-within .sentinel-row-menu { opacity: 1; }
  [data-sentinel-app] .sentinel-desktop-toggle { display: grid; }
  [data-sentinel-app] .sentinel-mobile-toggle { display: none; }
  [data-sentinel-app] .sentinel-sidebar { display: flex; }
  [data-sentinel-app] .sentinel-alerts-desktop { display: flex; }
  [data-sentinel-app] .sentinel-palette-item[aria-selected="true"],
  [data-sentinel-app] .sentinel-palette-item[data-selected="true"] { background: ${app.surfaces.active}; color: ${t.color.text}; }

  @keyframes sentinel-shimmer-move { from { background-position: -200% 0; } to { background-position: 200% 0; } }
  .sentinel-shimmer {
    background: linear-gradient(90deg, ${t.color.surface} 25%, ${t.color.surface3} 50%, ${t.color.surface} 75%);
    background-size: 200% 100%;
    animation: sentinel-shimmer-move 1.4s linear infinite;
  }
  @keyframes sentinel-spin { to { transform: rotate(360deg); } }
  .sentinel-spin { animation: sentinel-spin 0.9s linear infinite; }

  [data-sonner-toast] {
    background: ${t.color.surface3} !important;
    border: 1px solid ${t.color.hairlineStrong} !important;
    color: ${t.color.text} !important;
    border-radius: 10px !important;
    font-family: ${"var(--font-geist-sans)"} !important;
  }

  @media (max-width: 900px) {
    [data-sentinel-app] .sentinel-sidebar { display: none; }
    [data-sentinel-app] .sentinel-desktop-toggle { display: none; }
    [data-sentinel-app] .sentinel-mobile-toggle { display: grid; }
    [data-sentinel-app] .sentinel-alerts-desktop { display: none; }
  }

  @media (prefers-reduced-motion: reduce) {
    [data-sentinel-app] * { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; }
  }
`;

function ConnectGate() {
  const { publicKey, signMessage } = useWallet();
  const [authState, setAuthState] = React.useState<"idle" | AuthProgress | "error">("idle");
  const [authError, setAuthError] = React.useState<string | null>(null);
  const account = publicKey ? publicKey.toString() : null;

  /* Once a wallet is connected, run the full auth handshake in place:
     nonce -> SIWS message -> wallet signature -> session cookie. */
  React.useEffect(() => {
    if (!account || !signMessage || authState !== "idle") return;
    let cancelled = false;
    authenticateWithWallet(account, signMessage, (p) => {
      if (!cancelled) setAuthState(p);
    })
      .then(() => {
        /* the session cookie is set; reload so the middleware lets us through */
        window.location.reload();
      })
      .catch((e: unknown) => {
        if (cancelled) return;
        setAuthState("error");
        setAuthError(e instanceof Error ? e.message : "Authentication failed. Please try again.");
      });
    return () => {
      cancelled = true;
    };
  }, [account, signMessage, authState]);

  const authBusy = authState !== "idle" && authState !== "error";

  const authStatus =
    authState === "requesting-nonce"
      ? "Requesting nonce…"
      : authState === "awaiting-signature"
        ? "Waiting for wallet signature…"
        : authState === "verifying"
          ? "Verifying signature…"
          : "";

  return (
    <main
      style={{
        height: "100svh",
        display: "grid",
        placeItems: "center",
        background: t.color.base,
        padding: t.space.lg,
      }}
    >
      <div
        style={{
          width: "min(420px, 100%)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: t.space.xl,
          padding: `${t.space.xxl}px ${t.space.xl}px`,
          border: `1px solid ${t.color.hairlineStrong}`,
          borderRadius: t.radius.xl,
          background: t.color.surface,
          textAlign: "center",
        }}
      >
        <Logo />
        <p style={{ margin: 0, fontFamily: t.font.body, fontSize: 14.5, lineHeight: 1.6, color: t.color.textMuted }}>
          Sentinel runs on your wallet. Connect one and sign the login message; nothing else is signed until you approve it.
        </p>
        {account ? (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12, width: "100%" }}>
            <span style={{ fontFamily: t.font.mono, fontSize: 13, color: t.color.text, wordBreak: "break-all" }}>
              {account.slice(0, 4)}…{account.slice(-4)}
            </span>
            {authError ? (
              <>
                <p role="alert" style={{ margin: 0, fontFamily: t.font.body, fontSize: 13, color: t.color.risk }}>
                  {authError}
                </p>
                <button
                  onClick={() => {
                    setAuthError(null);
                    setAuthState("idle");
                  }}
                  style={{
                    appearance: "none",
                    cursor: "pointer",
                    border: `1px solid ${t.color.hairlineStrong}`,
                    borderRadius: t.radius.full,
                    background: "transparent",
                    color: t.color.text,
                    fontFamily: t.font.body,
                    fontSize: 14,
                    padding: `${t.space.sm}px ${t.space.xl}px`,
                  }}
                >
                  Try again
                </button>
              </>
            ) : (
              authStatus && (
                <p aria-live="polite" style={{ margin: 0, fontFamily: t.font.mono, fontSize: 12.5, color: t.color.textMuted }}>
                  {authStatus}
                </p>
              )
            )}
          </div>
        ) : (
          <WalletConnect size="lg" />
        )}
        <span style={{ fontFamily: t.font.mono, fontSize: 11, color: t.color.textDim }}>
          {authBusy ? "sign-in completes here — no redirect" : "one signature to log in, stored as a session"}
        </span>
      </div>
    </main>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { publicKey } = useWallet();
  const [isMobile, setIsMobile] = React.useState(false);
  const currentId = pathname.startsWith("/app/c/") ? pathname.slice("/app/c/".length) : null;
  const { data: alerts } = useAlerts();

  React.useEffect(() => {
    const mq = window.matchMedia("(max-width: 900px)");
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const alertsOpen = useUi((s) => s.alertsOpen);
  const setAlertsOpen = useUi((s) => s.setAlertsOpen);
  const mobileNavOpen = useUi((s) => s.mobileNavOpen);
  const setMobileNavOpen = useUi((s) => s.setMobileNavOpen);
  const paletteOpen = useUi((s) => s.paletteOpen);
  const setPaletteOpen = useUi((s) => s.setPaletteOpen);
  const shortcutsOpen = useUi((s) => s.shortcutsOpen);
  const setShortcutsOpen = useUi((s) => s.setShortcutsOpen);

  /* global shortcuts */
  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey;
      if (mod && e.key.toLowerCase() === "k" && !e.shiftKey) {
        e.preventDefault();
        router.push("/app");
      } else if (mod && e.shiftKey && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen(!useUi.getState().paletteOpen);
      } else if (e.key === "/" && !(e.target instanceof HTMLInputElement) && !(e.target instanceof HTMLTextAreaElement)) {
        e.preventDefault();
        document.getElementById("sentinel-composer")?.focus();
      } else if (e.key === "?" && !(e.target instanceof HTMLInputElement) && !(e.target instanceof HTMLTextAreaElement)) {
        e.preventDefault();
        setShortcutsOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [router, setPaletteOpen, setShortcutsOpen]);

  /* active-alert badge in the page title */
  React.useEffect(() => {
    const count = (alerts ?? []).filter((a) => a.status === "active").length;
    if (count > 0 && !document.title.startsWith("(")) {
      document.title = `(${count}) ${document.title}`;
    } else if (count === 0 && /^\(\d+\) /.test(document.title) && !/signature needed/.test(document.title)) {
      document.title = document.title.replace(/^\(\d+\) /, "");
    }
  }, [alerts]);

  if (!publicKey && API_MODE !== "mock") return <ConnectGate />;

  return (
    <div
      data-sentinel-app="true"
      style={{
        height: "100svh",
        display: "flex",
        overflow: "hidden",
        background: t.color.base,
        color: t.color.text,
        fontFamily: t.font.body,
        WebkitFontSmoothing: "antialiased",
      }}
    >
      <style dangerouslySetInnerHTML={{ __html: globalCss }} />

      <div className="sentinel-sidebar">
        <Sidebar currentId={currentId} />
      </div>

      <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", height: "100%" }}>
        <div style={{ flex: 1, minHeight: 0, display: "flex", minWidth: 0 }}>{children}</div>
      </div>

      {alertsOpen && (
        <aside
          className="sentinel-alerts-desktop sentinel-scroll"
          aria-label="Alerts panel"
          style={{
            width: app.alertsPanelWidth,
            flexShrink: 0,
            borderLeft: `1px solid ${t.color.hairline}`,
            background: t.color.baseDeep,
            height: "100%",
          }}
        >
          <AlertsPanel />
        </aside>
      )}

      {/* mobile alerts sheet */}
      <DialogPrimitive.Root open={alertsOpen && isMobile} onOpenChange={setAlertsOpen}>
        <DialogPrimitive.Portal>
          <DialogPrimitive.Overlay style={{ position: "fixed", inset: 0, zIndex: 80, background: "rgba(7,8,6,0.7)", backdropFilter: "blur(4px)" }} />
          <DialogPrimitive.Content
            aria-label="Alerts"
            style={{
              position: "fixed",
              zIndex: 81,
              top: 0,
              right: 0,
              bottom: 0,
              width: "min(400px, 100vw)",
              background: t.color.baseDeep,
              borderLeft: `1px solid ${t.color.hairlineStrong}`,
              outline: "none",
            }}
          >
            <DialogPrimitive.Title style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clipPath: "inset(50%)" }}>
              Alerts
            </DialogPrimitive.Title>
            <button
              aria-label="Close alerts"
              onClick={() => setAlertsOpen(false)}
              style={{ position: "absolute", top: 12, right: 12, zIndex: 2, appearance: "none", background: "transparent", border: `1px solid ${t.color.hairlineStrong}`, borderRadius: t.radius.md, width: 30, height: 30, display: "grid", placeItems: "center", color: t.color.textMuted, cursor: "pointer" }}
            >
              <X size={14} strokeWidth={1.75} />
            </button>
            <AlertsPanel />
          </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>

      <MobileNavDrawer currentId={currentId} />
      <CommandPalette currentId={currentId} />
      <ShortcutsDialog open={shortcutsOpen} onOpenChange={setShortcutsOpen} />
      <Toaster position="bottom-right" theme="dark" richColors={false} closeButton visibleToasts={4} />
    </div>
  );
}
