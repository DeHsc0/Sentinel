"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { useWallet } from "@solana/wallet-adapter-react";
import bs58 from "bs58";
import { Transaction, VersionedTransaction } from "@solana/web3.js";
import { Menu, PanelLeft, Send } from "lucide-react";
import { toast } from "sonner";
import { t, app } from "../../landing/tokens";
import { api } from "../api";
import { useMessages, useTelegram, useConversations } from "../lib/query";
import { useUi } from "../stores/ui";
import { Composer } from "./Composer";
import { MessageList } from "./MessageList";
import { humanTool } from "./ToolCallCard";
import { Message, StreamErrorNote } from "./Message";
import { StartScreen } from "./StartScreen";
import { TelegramDialog } from "./TelegramDialog";
import type { ActionConfirmationData, Conversation } from "../api/types";
import { authenticateWithWallet } from "../lib/auth";

/* Chat column for one conversation. Owns: streaming lifecycle, the sign loop,
   unsent drafts, and the empty-state start screen. */

export function ChatColumn({
  conversationId,
  onOpenMobileNav,
  onToggleSidebar,
}: {
  conversationId: string | null; // null = home (start screen, no conversation yet)
  onOpenMobileNav: () => void;
  onToggleSidebar: () => void;
}) {
  const router = useRouter();
  const qc = useQueryClient();
  const { publicKey, signMessage, signTransaction } = useWallet();
  const { data: telegram } = useTelegram();

  const drafts = useUi((s) => s.drafts);
  const setDraft = useUi((s) => s.setDraft);
  const live = useUi((s) => s.live[conversationId ?? "home-pending"]);
  const liveMessagesMap = useUi((s) => s.liveMessages);
  const signState = useUi((s) => s.signState[conversationId ?? "home"]);
  const draftKey = conversationId ?? "home";
  const draft = drafts[draftKey] ?? "";

  const { data: persisted, isLoading, isError, error, refetch } = useMessages(conversationId);
  const messages = React.useMemo(() => {
    if (!conversationId) return [];
    return [...(persisted ?? []), ...(liveMessagesMap[conversationId ?? ""] ?? [])];
  }, [persisted, liveMessagesMap, conversationId]);

  const cancelRef = React.useRef<(() => void) | null>(null);
  const sending = live?.status === "streaming";
  const [telegramOpen, setTelegramOpen] = React.useState(false);
  const liveMsgs = liveMessagesMap[conversationId ?? ""] ?? [];
  const streamingAgentId = sending ? liveMsgs[liveMsgs.length - 1]?.id : undefined;
  /* Live intent line: shown while the agent works, hidden once answer text
     starts streaming. Driven by the SSE intent events (coingecko_execute's
     `intent` arg; other tools get a human-readable label). */
  const agentStreaming = liveMsgs[liveMsgs.length - 1];
  const answerStarted = !!agentStreaming?.parts.some((p) => p.type === "markdown" && p.text.length > 0);
  const statusLine =
    sending && !answerStarted
      ? live?.intent
        ? live.intent.intent ?? `${humanTool(live.intent.name)}…`
        : "Thinking…"
      : null;

  /* ----------------------------- send / stream ---------------------------- */

  const send = React.useCallback(
    async (text: string, opts?: { key?: string; noConversation?: boolean }) => {
      const key = opts?.key ?? conversationId;
      if (!text.trim() || !key || sending) return;
      const serverId = opts?.noConversation ? undefined : conversationId ?? undefined;
      useUi.getState().startStream(key, text);
      useUi.getState().setSignState(key, { visible: false, state: "proposed" });
      let finalError: string | undefined;
      let activeKey = key;
      cancelRef.current = api.streamQuery(serverId, text, {
        onEvent: (event) => {
          /* A bare conversation row (no type field) = the backend just created
             the conversation. Put it in the conversations cache directly and
             move to the canonical URL. No refetch anywhere. */
          if (!("type" in event)) {
            const row = event as Conversation;
            qc.setQueryData<Conversation[]>(["conversations"], (old) => {
              const rest = (old ?? []).filter((c) => c.id !== row.id);
              return [{ id: row.id, title: row.title, createdAt: String(row.createdAt) }, ...rest];
            });
            if (row.id !== activeKey) {
              useUi.getState().migrateStream(activeKey, row.id);
              activeKey = row.id;
              router.push(`/app/c/${row.id}`);
            }
            return;
          }
          if (event.type === "error") {
            finalError = event.message;
            useUi.getState().endStream(activeKey, event.message);
            return;
          }
          /* The backend also emits the resolved id as a meta event; a no-op
             when the row event already migrated the keys. */
          if (event.type === "meta" && event.conversationId && event.conversationId !== activeKey) {
            useUi.getState().migrateStream(activeKey, event.conversationId);
            activeKey = event.conversationId;
            router.push(`/app/c/${event.conversationId}`);
            return;
          }
          useUi.getState().applyEvent(activeKey, event);
        },
        onDone: () => {
          useUi.getState().endStream(activeKey);
          /* Live messages stay in the store as the session's source of truth;
             the persisted copy is only read on the next full load. */
          void pollSign(activeKey);
        },
        onError: (message) => {
          finalError = message;
          useUi.getState().endStream(activeKey, message);
        },
      });

      async function pollSign(key: string) {
        /* The kit-side sign bridge pushes a pending transaction after an action
           tool runs. Poll briefly, then hand it to the user's wallet. */
        for (let i = 0; i < 10 && !finalError; i++) {
          const pending = await api.pollPendingSign(key);
          if (!pending.pending) {
            await new Promise((r) => setTimeout(r, 800));
            continue;
          }
          useUi.getState().setSignState(key, {
            visible: true,
            state: "awaiting-signature",
          });
          /* attach a confirmation card to the live agent message */
          const state = useUi.getState();
          const msgs = [...(state.liveMessages[key] ?? [])];
          const agent = msgs[msgs.length - 1];
          if (agent) {
            const card: ActionConfirmationData = {
              type: "actionConfirmation",
              action: pending.action ?? "Sign the transaction the agent prepared.",
              preview: { kind: "transfer", type: "transferPreview", symbol: "SOL", amount: 0, from: publicKey?.toBase58() ?? "", to: "", networkFeeSol: 0 },
              signerWallet: publicKey?.toBase58() ?? "",
              state: "proposed",
            };
            msgs[msgs.length - 1] = { ...agent, parts: [...agent.parts, { type: "data", data: card }] };
            useUi.setState({ liveMessages: { ...state.liveMessages, [key]: msgs } });
          }
          return; // signing is driven by the card handlers
        }
      }
    },
    [conversationId, sending, qc, publicKey, router]
  );

  /* Consume a handed-over query: "Ask agent about this" from the alerts panel.
     One read, then cleared. Runs on home (no conversation) or on the matching one. */
  const sentPending = React.useRef(false);
  React.useEffect(() => {
    if (sentPending.current) return;
    const raw = sessionStorage.getItem("sentinel-pending-query");
    if (!raw) return;
    let pending: { conversationId?: string; text?: string } | null = null;
    try {
      pending = JSON.parse(raw) as { conversationId?: string; text?: string };
    } catch {
      pending = null;
    }
    if (pending?.text && (!pending.conversationId || pending.conversationId === conversationId)) {
      sessionStorage.removeItem("sentinel-pending-query");
      sentPending.current = true;
      if (conversationId) void send(pending.text);
      else void send(pending.text, { key: "home-pending", noConversation: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conversationId]);

  /* Start-screen stream state: the home page waits for the server-assigned
     conversation id, then navigates. Surface errors here, not the chat list. */
  const [homeSending, setHomeSending] = React.useState(false);
  const [homeError, setHomeError] = React.useState<string | null>(null);
  React.useEffect(() => {
    if (conversationId) return;
    if (live?.status === "error") {
      setHomeSending(false);
      setHomeError(live.error ?? "The agent stream failed.");
    } else if (live?.status === "idle") {
      setHomeSending(false);
      setHomeError(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [live?.status, live?.error]);

  /* --------------------------- confirm & sign flow ------------------------- */

  const confirmAndSign = React.useCallback(async () => {
    if (!conversationId) return;
    useUi.getState().setSignState(conversationId, { state: "awaiting-signature" });
    for (let i = 0; i < 10; i++) {
      const pending = await api.pollPendingSign(conversationId);
      if (!pending.pending || !pending.unsignedTransaction) {
        await new Promise((r) => setTimeout(r, 500));
        continue;
      }
      try {
        if (!signTransaction) throw new Error("No wallet connected to sign the transaction.");
        const bytes = bs58.decode(pending.unsignedTransaction);
        let tx: VersionedTransaction | Transaction;
        try {
          tx = VersionedTransaction.deserialize(bytes);
        } catch {
          tx = Transaction.from(bytes);
        }
        const signed = await signTransaction(tx);
        const res = await api.submitSignedTransaction(conversationId, bs58.encode(signed.serialize()));
        useUi.getState().setSignState(conversationId, { visible: false, state: "confirmed", signature: res.signature });
        void qc.invalidateQueries({ queryKey: ["messages", conversationId] });
        await send(`Transaction result: the user approved the transaction in their wallet. Signature: ${res.signature ?? "submitted"}`);
      } catch (err) {
        const declined = err instanceof Error && /reject|cancel|denied/i.test(err.message);
        try {
          await api.submitDeclined(conversationId);
        } catch {
          /* ignore */
        }
        useUi.getState().setSignState(conversationId, {
          visible: false,
          state: declined ? "rejected" : "failed",
          failureReason: declined ? undefined : err instanceof Error ? err.message : undefined,
        });
        await send("Transaction result: the user rejected the transaction or the wallet could not sign it.");
      }
      return;
    }
  }, [conversationId, signTransaction, qc, send]);

  const rejectSign = React.useCallback(async () => {
    if (!conversationId) return;
    try {
      await api.submitDeclined(conversationId);
    } catch {
      /* ignore */
    }
    useUi.getState().setSignState(conversationId, { visible: false, state: "rejected" });
    await send("Transaction result: the user rejected the transaction before signing.");
  }, [conversationId, send]);

  /* --------------------------------- header -------------------------------- */

  const { data: conversations } = useConversations();
  const title = React.useMemo(
    () => (conversations ?? []).find((c) => c.id === conversationId)?.title ?? "Conversation",
    [conversations, conversationId]
  );

  const signRequested = signState?.state === "awaiting-signature";
  React.useEffect(() => {
    document.title = signRequested ? "(1) Sentinel — signature needed" : document.title.replace(/^\(1\) /, "");
  }, [signRequested]);

  const isHome = !conversationId;

  return (
    <section
      style={{
        flex: 1,
        minWidth: 0,
        display: "flex",
        flexDirection: "column",
        height: "100%",
        background: t.color.base,
      }}
      aria-label="Chat"
    >
      {/* header */}
      <header
        style={{
          height: 56,
          flexShrink: 0,
          display: "flex",
          alignItems: "center",
          gap: t.space.md,
          padding: `0 ${t.space.lg}px`,
          borderBottom: `1px solid ${t.color.hairline}`,
        }}
      >
        <button
          onClick={onToggleSidebar}
          aria-label="Toggle sidebar"
          className="sentinel-desktop-toggle"
          style={{ appearance: "none", background: "transparent", border: "none", color: t.color.textDim, cursor: "pointer", placeItems: "center", width: 30, height: 30 }}
        >
          <PanelLeft size={15} strokeWidth={1.75} />
        </button>
        <button
          onClick={onOpenMobileNav}
          aria-label="Open conversations"
          className="sentinel-mobile-toggle"
          style={{ appearance: "none", background: "transparent", border: "none", color: t.color.text, cursor: "pointer", placeItems: "center", width: 32, height: 32 }}
        >
          <Menu size={16} strokeWidth={1.75} />
        </button>

        {!isHome && (
          <div style={{ display: "flex", alignItems: "center", gap: t.space.md, minWidth: 0, flex: 1 }}>
            <h1 style={{ margin: 0, fontFamily: t.font.display, fontSize: 14.5, fontWeight: 600, letterSpacing: "-0.01em", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {title}
            </h1>
          </div>
        )}

        <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: t.space.sm, flexShrink: 0 }}>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontFamily: t.font.mono, fontSize: 10.5, color: t.color.textMuted, border: `1px solid ${t.color.hairlineStrong}`, borderRadius: t.radius.full, padding: `3px 9px` }}>
            <span style={{ width: 6, height: 6, borderRadius: t.radius.full, background: t.color.pass }} />
            {publicKey ? `${publicKey.toBase58().slice(0, 4)}…${publicKey.toBase58().slice(-4)}` : "no wallet"} · devnet
          </span>
          {telegram?.connected ? (
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                fontFamily: t.font.mono,
                fontSize: 10.5,
                color: t.color.pass,
                border: `1px solid rgba(76,195,138,0.35)`,
                background: t.color.passSoft,
                borderRadius: t.radius.full,
                padding: `3px 9px`,
              }}
            >
              Telegram connected
            </span>
          ) : (
            <button
              onClick={() => setTelegramOpen(true)}
              style={{
                appearance: "none",
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                fontFamily: t.font.mono,
                fontSize: 10.5,
                color: t.color.accent,
                border: `1px solid ${t.color.accentBorder}`,
                background: t.color.accentSoft,
                borderRadius: t.radius.full,
                padding: `4px 10px`,
                cursor: "pointer",
              }}
            >
              <Send size={10} strokeWidth={1.75} /> Connect to Telegram
            </button>
          )}
        </div>
      </header>

      {/* body */}
      {isHome ? (
        <StartScreen
          draft={draft}
          busy={homeSending}
          error={homeError}
          onDraftChange={(text) => setDraft(draftKey, text)}
          onSend={(text) => {
            setHomeSending(true);
            setHomeError(null);
            setDraft("home", "");
            /* No client-side id: the backend creates the conversation and the
               `meta` SSE event carries the real one; send() navigates on it. */
            void send(text, { key: "home-pending", noConversation: true });
          }}
        />
      ) : (
        <>
          <div style={{ display: "flex", flexDirection: "column", flex: 1, minHeight: 0, padding: `0 ${t.space.lg}px` }}>
            {isError ? (
              <div style={{ flex: 1, display: "grid", placeItems: "center" }}>
                <div style={{ textAlign: "center", display: "flex", flexDirection: "column", gap: t.space.md, alignItems: "center" }}>
                  <p style={{ margin: 0, fontFamily: t.font.body, fontSize: 14, color: t.color.textMuted }}>
                    {(error as Error)?.message?.includes("401")
                      ? "Session expired. Log in again with your wallet."
                      : "The backend is unreachable right now."}
                  </p>
                  <button
                    onClick={() => void refetch()}
                    style={{
                      appearance: "none",
                      background: "transparent",
                      border: `1px solid ${t.color.hairlineStrong}`,
                      borderRadius: t.radius.md,
                      color: t.color.text,
                      fontFamily: t.font.mono,
                      fontSize: 12.5,
                      padding: `7px 14px`,
                      cursor: "pointer",
                    }}
                  >
                    Retry
                  </button>
                  {(error as Error)?.message?.includes("401") && (
                    <button
                      onClick={() => {
                        if (!publicKey || !signMessage) return;
                        void authenticateWithWallet(publicKey.toString(), signMessage)
                          .then(() => window.location.reload())
                          .catch((e: unknown) =>
                            toast.error(e instanceof Error ? e.message : "Sign-in failed."),
                          );
                      }}
                      style={{
                        appearance: "none",
                        background: "transparent",
                        border: `1px solid ${t.color.accent}`,
                        borderRadius: t.radius.md,
                        color: t.color.accent,
                        fontFamily: t.font.mono,
                        fontSize: 12.5,
                        padding: "7px 14px",
                        cursor: "pointer",
                      }}
                    >
                      Sign in with wallet
                    </button>
                  )}
                </div>
              </div>
            ) : isLoading ? (
              <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: t.space.md, paddingTop: t.space.xl }} aria-hidden="true">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="sentinel-shimmer" style={{ height: 56, borderRadius: t.radius.md, marginLeft: i % 2 ? "auto" : 0, width: i % 2 ? "45%" : "80%" }} />
                ))}
              </div>
            ) : messages.length === 0 ? (
              <StartScreen
                draft={draft}
                onDraftChange={(text) => setDraft(draftKey, text)}
                onSend={(text) => void send(text)}
              />
            ) : (
              <MessageList
                messages={messages}
                streamingId={streamingAgentId}
                statusLine={statusLine}
                reduceMotion={matchMedia("(prefers-reduced-motion: reduce)").matches}
                signRequest={
                  signState?.visible || signState?.state === "awaiting-signature"
                    ? { onConfirm: () => void confirmAndSign(), onReject: () => void rejectSign(), busy: signState?.state === "awaiting-signature" }
                    : null
                }
              />
            )}

            {live?.status === "error" && live.error && (
              <div style={{ paddingBottom: t.space.md }}>
                <StreamErrorNote message={live.error} onRetry={() => useUi.getState().resetStream(conversationId!)} />
              </div>
            )}
          </div>

          <div
            style={{
              flexShrink: 0,
              padding: `${t.space.md}px ${t.space.lg}px`,
              paddingBottom: `calc(${t.space.md}px + env(safe-area-inset-bottom))`,
              borderTop: `1px solid ${t.color.hairline}`,
            }}
          >
            <div style={{ maxWidth: app.chatMaxWidth, margin: "0 auto" }}>
              <Composer
                id="sentinel-composer"
                value={draft}
                onChange={(text) => setDraft(draftKey, text)}
                onSend={(text) => void send(text)}
                onStop={() => {
                  cancelRef.current?.();
                  useUi.getState().endStream(conversationId!, "Stopped.");
                }}
                streaming={sending}
                quickActions={sending ? undefined : ["Scan my wallet", "Top long-tail movers", "Check a mint", "Create an alert on this"]}
                onQuickAction={(text) => setDraft(draftKey, text)}
                placeholder={sending ? "Streaming…" : "Ask about a token, a wallet, an alert…"}
              />
            </div>
          </div>
        </>
      )}

      <TelegramDialog open={telegramOpen} onOpenChange={setTelegramOpen} />
    </section>
  );
}
