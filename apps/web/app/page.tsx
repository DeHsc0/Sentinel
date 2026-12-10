"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties, type FormEvent } from "react";
import { useRouter } from "next/navigation";

type Conversation = {
  id: string;
  title: string;
  createdAt: string;
};

type Chat = {
  id: string;
  userQuery: string;
  agentResponse: string;
  createdAt: string;
};

type Message = {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: string;
  pending?: boolean;
};

type ApiErrorBody = {
  message?: unknown;
  success?: boolean;
};

class ApiRequestError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function parseError(res: Response): Promise<ApiRequestError> {
  let message = `Request failed with status ${res.status}`;
  try {
    const body = (await res.json()) as ApiErrorBody;
    if (typeof body.message === "string") message = body.message;
  } catch {
    // keep the status-based fallback
  }
  return new ApiRequestError(message, res.status);
}

async function apiGet<T>(url: string): Promise<T> {
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) throw await parseError(res);
  return (await res.json()) as T;
}

const page: CSSProperties = {
  display: "flex",
  height: "100svh",
  overflow: "hidden",
  fontSynthesis: "none",
};

const sidebar: CSSProperties = {
  width: 300,
  flexShrink: 0,
  display: "flex",
  flexDirection: "column",
  borderRight: "1px solid color-mix(in srgb, var(--foreground) 12%, transparent)",
  minHeight: 0,
};

const sidebarHeader: CSSProperties = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: 12,
  padding: "20px 20px 12px",
};

const sidebarTitle: CSSProperties = {
  fontSize: 16,
  fontWeight: 600,
  letterSpacing: "-0.01em",
};

const iconButton: CSSProperties = {
  appearance: "none",
  border: "1px solid color-mix(in srgb, var(--foreground) 12%, transparent)",
  background: "transparent",
  color: "var(--foreground)",
  borderRadius: 10,
  width: 32,
  height: 32,
  cursor: "pointer",
  fontSize: 14,
  lineHeight: 1,
};

const iconButtonDisabled: CSSProperties = {
  ...iconButton,
  opacity: 0.4,
  cursor: "not-allowed",
};

const conversationList: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: 4,
  padding: "0 12px 20px",
  overflowY: "auto",
  minHeight: 0,
};

const conversationItem: CSSProperties = {
  appearance: "none",
  border: "1px solid transparent",
  background: "transparent",
  color: "var(--foreground)",
  textAlign: "left",
  borderRadius: 12,
  padding: "10px 12px",
  cursor: "pointer",
  display: "flex",
  flexDirection: "column",
  gap: 2,
};

const conversationItemActive: CSSProperties = {
  ...conversationItem,
  background: "color-mix(in srgb, var(--foreground) 6%, transparent)",
  border: "1px solid color-mix(in srgb, var(--foreground) 12%, transparent)",
};

const conversationName: CSSProperties = {
  fontSize: 14,
  lineHeight: "20px",
  fontWeight: 500,
  overflow: "hidden",
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
};

const muted: CSSProperties = {
  fontSize: 12,
  lineHeight: "18px",
  opacity: 0.6,
};

const chatPane: CSSProperties = {
  flex: 1,
  display: "flex",
  flexDirection: "column",
  minWidth: 0,
  minHeight: 0,
};

const chatHeader: CSSProperties = {
  padding: "20px 24px 16px",
  borderBottom: "1px solid color-mix(in srgb, var(--foreground) 12%, transparent)",
};

const messages: CSSProperties = {
  flex: 1,
  overflowY: "auto",
  display: "flex",
  flexDirection: "column",
  gap: 16,
  padding: "24px",
  minHeight: 0,
};

const bubbleRow = (role: Message["role"]): CSSProperties => ({
  display: "flex",
  justifyContent: role === "user" ? "flex-end" : "flex-start",
});

const bubble = (role: Message["role"], pending: boolean): CSSProperties => ({
  maxWidth: "min(640px, 85%)",
  padding: "12px 16px",
  borderRadius: 16,
  fontSize: 14,
  lineHeight: "22px",
  whiteSpace: "pre-wrap",
  wordBreak: "break-word",
  opacity: pending ? 0.6 : 1,
  border: "1px solid color-mix(in srgb, var(--foreground) 12%, transparent)",
  background:
    role === "user"
      ? "var(--foreground)"
      : "color-mix(in srgb, var(--foreground) 4%, transparent)",
  color: role === "user" ? "var(--background)" : "var(--foreground)",
  borderBottomRightRadius: role === "user" ? 4 : 16,
  borderBottomLeftRadius: role === "user" ? 16 : 4,
});

const errorBanner: CSSProperties = {
  margin: "0 24px 12px",
  padding: "10px 14px",
  borderRadius: 12,
  fontSize: 13,
  lineHeight: "20px",
  color: "#d0342c",
  border: "1px solid color-mix(in srgb, #d0342c 40%, transparent)",
  background: "color-mix(in srgb, #d0342c 8%, transparent)",
};

const centered: CSSProperties = {
  flex: 1,
  display: "grid",
  placeItems: "center",
  padding: 32,
  textAlign: "center",
};

const composer: CSSProperties = {
  display: "flex",
  gap: 12,
  alignItems: "flex-end",
  padding: "16px 24px 20px",
  borderTop: "1px solid color-mix(in srgb, var(--foreground) 12%, transparent)",
};

const textarea: CSSProperties = {
  flex: 1,
  resize: "none",
  fontFamily: "var(--font-geist-sans)",
  fontSize: 14,
  lineHeight: "22px",
  color: "var(--foreground)",
  background: "transparent",
  padding: "12px 16px",
  borderRadius: 14,
  border: "1px solid color-mix(in srgb, var(--foreground) 12%, transparent)",
  outline: "none",
  minHeight: 46,
  maxHeight: 160,
};

const sendButton: CSSProperties = {
  appearance: "none",
  borderRadius: 128,
  height: 46,
  padding: "0 20px",
  fontFamily: "var(--font-geist-sans)",
  fontSize: 14,
  fontWeight: 500,
  border: "1px solid transparent",
  cursor: "pointer",
  background: "var(--foreground)",
  color: "var(--background)",
};

const sendButtonDisabled: CSSProperties = {
  ...sendButton,
  opacity: 0.5,
  cursor: "not-allowed",
};

function chatsToMessages(chats: Chat[]): Message[] {
  const out: Message[] = [];
  for (const chat of chats) {
    out.push({
      id: `${chat.id}-user`,
      role: "user",
      content: chat.userQuery,
      createdAt: chat.createdAt,
    });
    out.push({
      id: `${chat.id}-assistant`,
      role: "assistant",
      content: chat.agentResponse,
      createdAt: chat.createdAt,
    });
  }
  return out;
}

function formatTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function ChatPage() {
  const router = useRouter();

  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [chats, setChats] = useState<Chat[]>([]);
  const [pendingQuery, setPendingQuery] = useState<Message | null>(null);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loadingConversations, setLoadingConversations] = useState(true);
  const [loadingChats, setLoadingChats] = useState(false);
  const [sending, setSending] = useState(false);

  const messagesRef = useRef<HTMLDivElement | null>(null);

  const handleApiError = useCallback(
    (err: unknown) => {
      if (err instanceof ApiRequestError && err.status === 401) {
        router.replace("/login");
        return;
      }
      setError(err instanceof Error ? err.message : "Something went wrong.");
    },
    [router]
  );

  const loadConversations = useCallback(async () => {
    setLoadingConversations(true);
    setError(null);
    try {
      const data = await apiGet<Conversation[]>("/api/conversation");
      setConversations(data);
      setSelectedId((current) => {
        if (current && data.some((c) => c.id === current)) return current;
        return data[0]?.id ?? null;
      });
    } catch (err) {
      handleApiError(err);
    } finally {
      setLoadingConversations(false);
    }
  }, [handleApiError]);

  const loadChats = useCallback(
    async (conversationId: string) => {
      setLoadingChats(true);
      try {
        const data = await apiGet<Chat[]>(`/api/chat/${encodeURIComponent(conversationId)}`);
        setChats(data);
      } catch (err) {
        setChats([]);
        if (!(err instanceof ApiRequestError && err.status === 404)) {
          handleApiError(err);
        }
      } finally {
        setLoadingChats(false);
      }
    },
    [handleApiError]
  );

  const createNewConversation = useCallback(() => {
    const id = crypto.randomUUID();
    setConversations((prev) => [
      { id, title: "New conversation", createdAt: new Date().toISOString() },
      ...prev,
    ]);
    setSelectedId(id);
    setChats([]);
    setPendingQuery(null);
    setError(null);
  }, []);

  useEffect(() => {
    void loadConversations();
  }, [loadConversations]);

  useEffect(() => {
    setChats([]);
    setPendingQuery(null);
    if (selectedId) void loadChats(selectedId);
  }, [selectedId, loadChats]);

  useEffect(() => {
    const el = messagesRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [chats, pendingQuery]);

  const send = useCallback(
    async (event: FormEvent) => {
      event.preventDefault();
      const text = draft.trim();
      if (!text || !selectedId || sending) return;

      setSending(true);
      setError(null);
      setDraft("");
      setPendingQuery({
        id: "pending",
        role: "user",
        content: text,
        createdAt: new Date().toISOString(),
        pending: true,
      });

      try {
        const res = await fetch("/api/query", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ userQuery: text, conversationId: selectedId }),
        });
        if (!res.ok) throw await parseError(res);
        setPendingQuery(null);
        await loadChats(selectedId);
      } catch (err) {
        setPendingQuery(null);
        setDraft(text);
        handleApiError(err);
      } finally {
        setSending(false);
      }
    },
    [draft, selectedId, sending, loadChats, handleApiError]
  );

  const selectedConversation = conversations.find((c) => c.id === selectedId) ?? null;
  const messagesToRender = chatsToMessages(chats);

  return (
    <main style={page}>
      <aside style={sidebar}>
        <div style={sidebarHeader}>
          <span style={sidebarTitle}>Conversations</span>
          <div style={{ display: "flex", gap: 8 }}>
            <button
              style={iconButton}
              onClick={createNewConversation}
              title="New conversation"
              aria-label="New conversation"
            >
              +
            </button>
            <button
              style={loadingConversations ? iconButtonDisabled : iconButton}
              onClick={() => void loadConversations()}
              disabled={loadingConversations}
              title="Refresh conversations"
              aria-label="Refresh conversations"
            >
              ↻
            </button>
          </div>
        </div>

        <div style={conversationList}>
          {loadingConversations && conversations.length === 0 && (
            <span style={muted}>Loading conversations…</span>
          )}

          {!loadingConversations && conversations.length === 0 && (
            <span style={muted}>No conversations yet.</span>
          )}

          {conversations.map((conversation) => (
            <button
              key={conversation.id}
              style={conversation.id === selectedId ? conversationItemActive : conversationItem}
              onClick={() => setSelectedId(conversation.id)}
            >
              <span style={conversationName}>{conversation.title}</span>
              <span style={muted}>{formatTime(conversation.createdAt)}</span>
            </button>
          ))}
        </div>
      </aside>

      <section style={chatPane}>
        <header style={chatHeader}>
          <div style={{ fontSize: 16, fontWeight: 600, letterSpacing: "-0.01em" }}>
            {selectedConversation ? selectedConversation.title : "Chat"}
          </div>
          {selectedConversation && (
            <div style={muted}>Started {formatTime(selectedConversation.createdAt)}</div>
          )}
        </header>

        {error && (
          <div style={errorBanner} role="alert">
            {error}
          </div>
        )}

        {!selectedId ? (
          <div style={centered}>
            <p style={muted}>
              {loadingConversations
                ? "Loading your conversations…"
                : "Select a conversation to start chatting."}
            </p>
          </div>
        ) : (
          <div ref={messagesRef} style={messages}>
            {loadingChats && messagesToRender.length === 0 && (
              <p style={muted}>Loading messages…</p>
            )}

            {!loadingChats && messagesToRender.length === 0 && !pendingQuery && (
              <p style={muted}>No messages yet. Ask something about Solana.</p>
            )}

            {messagesToRender.map((message) => (
              <div key={message.id} style={bubbleRow(message.role)}>
                <div style={bubble(message.role, false)}>{message.content}</div>
              </div>
            ))}

            {pendingQuery && (
              <div key={pendingQuery.id} style={bubbleRow(pendingQuery.role)}>
                <div style={bubble(pendingQuery.role, true)}>{pendingQuery.content}</div>
              </div>
            )}

            {sending && (
              <div style={bubbleRow("assistant")}>
                <div style={bubble("assistant", true)}>Thinking…</div>
              </div>
            )}
          </div>
        )}

        <form style={composer} onSubmit={send}>
          <textarea
            style={textarea}
            placeholder={selectedId ? "Ask about Solana…" : "Select a conversation first"}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                void send(e);
              }
            }}
            disabled={!selectedId || sending}
            rows={1}
          />
          <button
            type="submit"
            style={!selectedId || sending || !draft.trim() ? sendButtonDisabled : sendButton}
            disabled={!selectedId || sending || !draft.trim()}
          >
            {sending ? "Sending…" : "Send"}
          </button>
        </form>
      </section>
    </main>
  );
}
