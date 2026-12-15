import type { Alert, ChatMessage, Conversation, MessagePart, SentinelApi, StreamEvent, TelegramStatus, AppStatus } from "./types";


async function json<T>(resOrUrl: Response | string, init?: RequestInit): Promise<T> {
  const res = typeof resOrUrl === "string" ? await fetch(resOrUrl, { cache: "no-store", ...init }) : resOrUrl;
  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const body = (await res.json()) as { message?: string };
      if (body?.message) message = body.message;
    } catch {
    }
    throw new Error(message);
  }
  return (await res.json()) as T;
}

function chatRowToMessages(row: { id: string; userQuery: string; agentResponse: string; createdAt: string }): ChatMessage[] {
  return [
    { id: `${row.id}-user`, role: "user", parts: [{ type: "text", text: row.userQuery }], createdAt: row.createdAt },
    {
      id: `${row.id}-agent`,
      role: "agent",
      parts: row.agentResponse ? ([{ type: "markdown", text: row.agentResponse }] as MessagePart[]) : [],
      createdAt: row.createdAt,
    },
  ];
}

export const realApi: SentinelApi = {
  async listConversations() {
    const data = await json<unknown>("/api/conversation", { cache: "no-store" });
    const rows = Array.isArray(data)
      ? (data as { id: string; title: string; createdAt: string }[])
      : (((data as { conversations?: { id: string; title: string; createdAt: string }[] }).conversations ?? []) as { id: string; title: string; createdAt: string }[]);
    return rows.map((r) => ({ id: r.id, title: r.title, createdAt: r.createdAt }));
  },

  async listMessages(conversationId) {
    const rows = await json<{ id: string; userQuery: string; agentResponse: string; createdAt: string }[]>(
      `/api/chat/${encodeURIComponent(conversationId)}`,
      { cache: "no-store" }
    );
    return rows.flatMap(chatRowToMessages);
  },

  async deleteConversation() {
    throw new Error("Conversation deletion is not implemented on the backend yet.");
  },
  async renameConversation() {
    throw new Error("Conversation rename is not implemented on the backend yet.");
  },
  async pinConversation() {
    throw new Error("Conversation pinning is not implemented on the backend yet.");
  },

  streamQuery(conversationId, userQuery, handlers) {
    const controller = new AbortController();
    (async () => {
      try {
        const res = await fetch("/api/query", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(conversationId ? { userQuery, conversationId } : { userQuery }),
          signal: controller.signal,
        });
        if (!res.ok || !res.body) throw new Error(`Query failed (${res.status})`);

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          let sep: number;
          while ((sep = buffer.indexOf("\n\n")) !== -1) {
            const frame = buffer.slice(0, sep);
            buffer = buffer.slice(sep + 2);
            for (const line of frame.split("\n")) {
              if (!line.startsWith("data:")) continue;
              const payload = line.slice(5).trim();
              if (!payload) continue;
              let event: StreamEvent;
              try {
                event = JSON.parse(payload) as StreamEvent;
              } catch {
                continue;
              }
              handlers.onEvent(event);
            }
          }
        }
        handlers.onDone();
      } catch (err) {
        if (controller.signal.aborted) return;
        handlers.onError(err instanceof Error ? err.message : "The agent stream failed.");
      }
    })();
    return () => controller.abort();
  },

  async pollPendingSign(conversationId) {
    return json<{ pending: boolean; action?: string; unsignedTransaction?: string }>(
      `/api/sign/pending?conversationId=${encodeURIComponent(conversationId)}`
    );
  },

  async submitSignedTransaction(conversationId, signedTransaction) {
    const res = await fetch("/api/sign/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ conversationId, signedTransaction }),
    });
    return json<{ signature?: string }>(res);
  },

  async submitDeclined(conversationId) {
    const res = await fetch("/api/sign/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ conversationId, declined: true }),
    });
    await json(res);
  },

  async listAlerts() {
    const rows = await json<Record<string, unknown>[]>("/api/alert");
    return rows.map((row, i) => ({
      id: String(row.id ?? `alert-${i}`),
      title: String(row.title ?? "Alert"),
      description: String(row.description ?? ""),
      status: row.status === "inactive" ? ("inactive" as const) : ("active" as const),
      createdAt: String(row.createdAt ?? new Date().toISOString()),
    }));
  },

  async telegramStatus() {
    const res = await json<{ data?: { connected?: boolean } }>("/api/telegram/status", { cache: "no-store" });
    return { connected: Boolean(res.data?.connected) };
  },

  async telegramLinkToken() {
    const res = await json<{ data?: { hash?: string }; success?: boolean }>("/api/telegram/link");
    return res.data?.hash ?? "";
  },

  async appStatus() {
    return {
      sources: [
        { label: "CoinGecko", live: true },
        { label: "On-chain", live: true },
      ],
    };
  },
};
