import { create } from "zustand";
import type { ChatMessage, StreamEvent, ToolCallPart } from "../api/types";

/* UI-only state. No persistence, no DB access — presentation state for the shell. */

type LiveStream = {
  status: "idle" | "streaming" | "error";
  text: string;
  intent?: { name: string; intent?: string };
  error?: string;
  canceled?: boolean;
};

type UiState = {
  sidebarCollapsed: boolean;
  toggleSidebar: () => void;
  mobileNavOpen: boolean;
  setMobileNavOpen: (v: boolean) => void;
  alertsOpen: boolean;
  setAlertsOpen: (v: boolean) => void;
  paletteOpen: boolean;
  setPaletteOpen: (v: boolean) => void;
  shortcutsOpen: boolean;
  setShortcutsOpen: (v: boolean) => void;
  drafts: Record<string, string>;
  setDraft: (conversationId: string, text: string) => void;
  live: Record<string, LiveStream>;
  liveMessages: Record<string, ChatMessage[]>;
  startStream: (conversationId: string, userQuery: string) => void;
  applyEvent: (conversationId: string, event: StreamEvent) => void;
  endStream: (conversationId: string, error?: string) => void;
  resetStream: (conversationId: string) => void;
  migrateStream: (fromId: string, toId: string) => void;
  signState: Record<string, { visible: boolean; state: string; signature?: string; failureReason?: string }>;
  setSignState: (conversationId: string, patch: Partial<{ visible: boolean; state: string; signature?: string; failureReason?: string }>) => void;
};

export const useUi = create<UiState>((set) => ({
  sidebarCollapsed: false,
  toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
  mobileNavOpen: false,
  setMobileNavOpen: (v) => set({ mobileNavOpen: v }),
  alertsOpen: false,
  setAlertsOpen: (v) => set({ alertsOpen: v }),
  paletteOpen: false,
  setPaletteOpen: (v) => set({ paletteOpen: v }),
  shortcutsOpen: false,
  setShortcutsOpen: (v) => set({ shortcutsOpen: v }),
  drafts: {},
  setDraft: (conversationId, text) =>
    set((s) => ({ drafts: { ...s.drafts, [conversationId || "home"]: text } })),
  live: {},
  liveMessages: {},
  startStream: (conversationId, userQuery) =>
    set((s) => ({
      live: { ...s.live, [conversationId]: { status: "streaming", text: "" } },
      liveMessages: {
        ...s.liveMessages,
        [conversationId]: [
          ...(s.liveMessages[conversationId] ?? []),
          { id: `live-${Date.now()}-user`, role: "user", parts: [{ type: "text", text: userQuery }], createdAt: new Date().toISOString() },
          { id: `live-${Date.now()}-agent`, role: "agent", parts: [], createdAt: new Date().toISOString() },
        ],
      },
    })),
  applyEvent: (conversationId, event) =>
    set((s) => {
      /* meta/error and the bare conversation row are consumed by the caller
         (cache writes, key migration), never by the message store. */
      if (!("type" in event) || event.type === "meta" || event.type === "error") return s;
      const stream = s.live[conversationId] ?? { status: "streaming" as const, text: "" };
      const msgs = [...(s.liveMessages[conversationId] ?? [])];
      const agentIdx = msgs.length - 1;
      const agent = msgs[agentIdx];
      if (!agent) return s;

      if (event.type === "intent") {
        /* One tool activity entry per named tool; the SSE emits one intent per tool turn. */
        const parts = [...agent.parts];
        const existingIdx = parts.findIndex((p) => p.type === "tool" && p.tool === event.name);
        const tool: ToolCallPart = {
          type: "tool",
          id: `tool-${event.name}-${existingIdx >= 0 ? existingIdx : parts.length}`,
          tool: event.name,
          status: "running",
          summary: event.intent,
        };
        if (existingIdx >= 0) parts[existingIdx] = { ...tool, status: "running" };
        else parts.push(tool);
        msgs[agentIdx] = { ...agent, parts };
        return {
          live: { ...s.live, [conversationId]: { ...stream, intent: { name: event.name, intent: event.intent } } },
          liveMessages: { ...s.liveMessages, [conversationId]: msgs },
        };
      }

      /* token */
      const parts = [...agent.parts];
      const lastText = parts[parts.length - 1];
      if (lastText?.type === "markdown") {
        parts[parts.length - 1] = { type: "markdown", text: lastText.text + event.content };
      } else {
        parts.push({ type: "markdown", text: event.content });
      }
      msgs[agentIdx] = { ...agent, parts };
      return {
        live: { ...s.live, [conversationId]: { ...stream, text: stream.text + event.content } },
        liveMessages: { ...s.liveMessages, [conversationId]: msgs },
      };
    }),
  endStream: (conversationId, error) =>
    set((s) => {
      const msgs = [...(s.liveMessages[conversationId] ?? [])];
      const agentIdx = msgs.length - 1;
      const agent = msgs[agentIdx];
      if (agent) {
        msgs[agentIdx] = {
          ...agent,
          parts: agent.parts.map((p) =>
            p.type === "tool" && p.status === "running" ? { ...p, status: error ? "failed" : "done" } : p
          ),
        };
      }
      return {
        live: { ...s.live, [conversationId]: { status: error ? "error" : "idle", text: "", error } },
        liveMessages: { ...s.liveMessages, [conversationId]: msgs },
      };
    }),
  resetStream: (conversationId) =>
    set((s) => {
      const live = { ...s.live };
      delete live[conversationId];
      return { live };
    }),
  migrateStream: (fromId, toId) =>
    set((s) => {
      if (fromId === toId) return s;
      const live = { ...s.live };
      const liveMessages = { ...s.liveMessages };
      const drafts = { ...s.drafts };
      if (live[fromId]) {
        live[toId] = live[fromId];
        delete live[fromId];
      }
      if (liveMessages[fromId]) {
        liveMessages[toId] = liveMessages[fromId];
        delete liveMessages[fromId];
      }
      if (drafts[fromId] !== undefined) {
        drafts[toId] = drafts[fromId];
        delete drafts[fromId];
      }
      return { live, liveMessages, drafts };
    }),
  signState: {},
  setSignState: (conversationId, patch) =>
    set((s) => ({
      signState: {
        ...s.signState,
        [conversationId]: { visible: false, state: "proposed", ...s.signState[conversationId], ...patch },
      },
    })),
}));
