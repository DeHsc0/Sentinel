"use client";

import * as React from "react";
import { useRouter, usePathname } from "next/navigation";
import * as DropdownMenuPrimitive from "@radix-ui/react-dropdown-menu";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { useQueryClient } from "@tanstack/react-query";
import { AnimatePresence, motion } from "motion/react";
import { useReducedMotion } from "motion/react";
import { Bell, ChevronRight, Copy, LogOut, PanelLeft, Pin, Plus, Search, Send, Settings, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { t, app } from "../../landing/tokens";
import { Logo } from "../../landing/Logo";
import { useWallet } from "@solana/wallet-adapter-react";
import { api } from "../api";
import { useAlerts, useTelegram, useConversations } from "../lib/query";
import { useUi } from "../stores/ui";
import { groupKey, relTime, type GroupKey } from "../lib/format";
import type { Conversation } from "../api/types";

export function truncateAddr(address: string): string {
  return `${address.slice(0, 4)}…${address.slice(-4)}`;
}

const menuContent: React.CSSProperties = {
  minWidth: 160,
  background: t.color.surface3,
  border: `1px solid ${t.color.hairlineStrong}`,
  borderRadius: t.radius.md,
  padding: 4,
  boxShadow: "0 12px 32px rgba(0,0,0,0.5)",
  zIndex: 70,
};

const menuItem: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: 8,
  width: "100%",
  padding: "7px 10px",
  background: "transparent",
  border: "none",
  borderRadius: t.radius.sm,
  color: t.color.text,
  fontFamily: t.font.body,
  fontSize: 13,
  cursor: "pointer",
  textAlign: "left",
};

function ConversationRow({ convo, active, onOpen }: { convo: Conversation; active: boolean; onOpen: () => void }) {
  const qc = useQueryClient();
  const router = useRouter();
  const { data: alerts } = useAlerts();
  const hasActiveAlert = (alerts ?? []).some((a) => a.status === "active");

  /* All sidebar mutations write the query cache directly — nothing refetches. */
  const patchCache = (fn: (c: Conversation) => Conversation) => {
    qc.setQueryData<Conversation[]>(["conversations"], (old) => (old ?? []).map((c) => (c.id === convo.id ? fn(c) : c)));
  };

  const rename = () => {
    const title = window.prompt("Rename conversation", convo.title);
    if (!title || title === convo.title) return;
    patchCache((c) => ({ ...c, title }));
    void api.renameConversation(convo.id, title).catch((e: Error) => toast.error(e.message));
  };

  const pin = () => {
    const next = !convo.pinned;
    patchCache((c) => ({ ...c, pinned: next }));
    void api.pinConversation(convo.id, next).catch((e: Error) => toast.error(e.message));
  };

  const del = () => {
    /* optimistic: remove immediately; restore on failure */
    const snapshot = qc.getQueryData<Conversation[]>(["conversations"]);
    qc.setQueryData<Conversation[]>(["conversations"], (old) => (old ?? []).filter((c) => c.id !== convo.id));
    if (active) router.push("/app");
    void api.deleteConversation(convo.id).catch((e: Error) => {
      toast.error(e.message);
      if (snapshot) qc.setQueryData(["conversations"], snapshot);
    });
  };

  return (
    <div className="sentinel-convo-row" style={{ display: "flex", alignItems: "center", borderRadius: t.radius.md }}>
      <button
        onClick={onOpen}
        aria-current={active ? "page" : undefined}
        style={{
          appearance: "none",
          flex: 1,
          minWidth: 0,
          display: "flex",
          flexDirection: "column",
          gap: 2,
          textAlign: "left",
          padding: `9px 10px`,
          borderRadius: t.radius.md,
          border: `1px solid ${active ? t.color.hairlineStrong : "transparent"}`,
          background: active ? app.surfaces.active : "transparent",
          cursor: "pointer",
        }}
      >
        <span style={{ display: "flex", alignItems: "center", gap: 6, minWidth: 0 }}>
          {convo.pinned && <Pin size={10} strokeWidth={2} style={{ color: t.color.accent, flexShrink: 0 }} />}
          <span style={{ fontFamily: t.font.body, fontSize: 13.5, fontWeight: 500, color: t.color.text, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {convo.title}
          </span>
          {hasActiveAlert && <Bell size={10} strokeWidth={2} style={{ color: t.color.accent, flexShrink: 0 }} />}
        </span>
        <span style={{ fontFamily: t.font.mono, fontSize: 10.5, color: t.color.textDim }}>{relTime(convo.createdAt)}</span>
      </button>

      <DropdownMenuPrimitive.Root>
        <DropdownMenuPrimitive.Trigger asChild>
          <button
            aria-label={`Conversation options for ${convo.title}`}
            style={{
              appearance: "none",
              width: 26,
              height: 26,
              marginRight: 4,
              display: "grid",
              placeItems: "center",
              background: "transparent",
              border: "none",
              color: t.color.textDim,
              cursor: "pointer",
              borderRadius: t.radius.sm,
              opacity: 0,
            }}
            className="sentinel-row-menu"
          >
            ⋯
          </button>
        </DropdownMenuPrimitive.Trigger>
        <DropdownMenuPrimitive.Portal>
          <DropdownMenuPrimitive.Content style={menuContent} align="end" sideOffset={4}>
            <DropdownMenuPrimitive.Item style={menuItem} onSelect={rename}>
              Rename
            </DropdownMenuPrimitive.Item>
            <DropdownMenuPrimitive.Item style={menuItem} onSelect={pin}>
              <Pin size={13} strokeWidth={1.75} /> {convo.pinned ? "Unpin" : "Pin"}
            </DropdownMenuPrimitive.Item>
            <DropdownMenuPrimitive.Item style={{ ...menuItem, color: t.color.statusFailed }} onSelect={del}>
              <Trash2 size={13} strokeWidth={1.75} /> Delete
            </DropdownMenuPrimitive.Item>
          </DropdownMenuPrimitive.Content>
        </DropdownMenuPrimitive.Portal>
      </DropdownMenuPrimitive.Root>
    </div>
  );
}

function SidebarContent({ currentId, onNavigate }: { currentId: string | null; onNavigate?: () => void }) {
  const router = useRouter();
  const [search, setSearch] = React.useState("");
  const { data: conversations, isLoading } = useConversations();
  const { data: alerts } = useAlerts();
  const { data: telegram } = useTelegram();
  const { publicKey, disconnect } = useWallet();
  const setAlertsOpen = useUi((s) => s.setAlertsOpen);
  const setMobileNavOpen = useUi((s) => s.setMobileNavOpen);

  const activeCount = (alerts ?? []).filter((a) => a.status === "active").length;

  const filtered = React.useMemo(() => {
    const list = conversations ?? [];
    if (!search.trim()) return list;
    const q = search.toLowerCase();
    return list.filter((c) => c.title.toLowerCase().includes(q));
  }, [conversations, search]);

  const groups = React.useMemo(() => {
    const order: GroupKey[] = ["Today", "Yesterday", "Previous 7 days", "Older"];
    const pinned = filtered.filter((c) => c.pinned);
    const rest = filtered.filter((c) => !c.pinned);
    const out: { key: GroupKey | "Pinned"; items: Conversation[] }[] = [];
    if (pinned.length) out.push({ key: "Pinned", items: pinned });
    for (const key of order) {
      const items = rest.filter((c) => groupKey(c.createdAt) === key);
      if (items.length) out.push({ key, items });
    }
    return out;
  }, [filtered]);

  const open = (id: string) => {
    router.push(`/app/c/${id}`);
    onNavigate?.();
    setMobileNavOpen(false);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", minWidth: 0 }}>
      <div style={{ padding: `${t.space.md}px ${t.space.md}px ${t.space.sm}px`, display: "flex", alignItems: "center", justifyContent: "space-between", gap: t.space.sm }}>
        <button onClick={() => router.push("/app")} style={{ appearance: "none", background: "transparent", border: "none", cursor: "pointer", padding: 0 }}>
          <Logo compact />
        </button>
        <button
          onClick={() => useUi.getState().toggleSidebar()}
          aria-label="Collapse sidebar"
          style={{
            appearance: "none",
            width: 30,
            height: 30,
            display: "grid",
            placeItems: "center",
            background: "transparent",
            border: "none",
            color: t.color.textDim,
            cursor: "pointer",
          }}
        >
          <PanelLeft size={15} strokeWidth={1.75} />
        </button>
      </div>

      <div style={{ padding: `0 ${t.space.md}px ${t.space.sm}px` }}>
        <button
          onClick={() => {
            router.push("/app");
            onNavigate?.();
            setMobileNavOpen(false);
          }}
          style={{
            appearance: "none",
            width: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: t.space.sm,
            padding: `10px 12px`,
            background: t.color.accent,
            color: "#151005",
            border: `1px solid ${t.color.accent}`,
            borderRadius: t.radius.md,
            fontFamily: t.font.body,
            fontSize: 13.5,
            fontWeight: 550,
            cursor: "pointer",
          }}
        >
          <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
            <Plus size={14} strokeWidth={2.25} /> New conversation
          </span>
          <kbd style={{ fontFamily: t.font.mono, fontSize: 10, opacity: 0.75, border: "1px solid rgba(21,16,5,0.35)", borderRadius: 4, padding: "1px 5px" }}>⌘K</kbd>
        </button>
      </div>

      <div style={{ padding: `0 ${t.space.md}px ${t.space.sm}px` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, padding: `0 10px`, height: 34, border: `1px solid ${t.color.hairlineStrong}`, borderRadius: t.radius.md, background: t.color.surface }}>
          <Search size={13} strokeWidth={1.75} style={{ color: t.color.textDim, flexShrink: 0 }} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search conversations"
            aria-label="Search conversations"
            style={{
              flex: 1,
              minWidth: 0,
              background: "transparent",
              border: "none",
              outline: "none",
              color: t.color.text,
              fontFamily: t.font.body,
              fontSize: 13,
            }}
          />
          {search && (
            <button aria-label="Clear search" onClick={() => setSearch("")} style={{ appearance: "none", background: "transparent", border: "none", color: t.color.textDim, cursor: "pointer", padding: 0, display: "grid" }}>
              <X size={12} strokeWidth={2} />
            </button>
          )}
        </div>
      </div>

      <div style={{ padding: `0 ${t.space.md}px ${t.space.sm}px` }}>
        <button
          onClick={() => {
            setAlertsOpen(true);
            setMobileNavOpen(false);
          }}
          style={{
            appearance: "none",
            width: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: `8px 10px`,
            background: "transparent",
            border: "none",
            borderRadius: t.radius.md,
            color: t.color.textMuted,
            fontFamily: t.font.body,
            fontSize: 13.5,
            cursor: "pointer",
          }}
        >
          <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
            <Bell size={14} strokeWidth={1.75} /> Alerts
          </span>
          {activeCount > 0 && (
            <span
              style={{
                fontFamily: t.font.mono,
                fontSize: 10.5,
                color: t.color.accent,
                border: `1px solid ${t.color.accentBorder}`,
                background: t.color.accentSoft,
                borderRadius: t.radius.full,
                padding: `1px 7px`,
              }}
            >
              {activeCount}
            </span>
          )}
        </button>
      </div>

      <nav className="sentinel-scroll" aria-label="Conversations" style={{ flex: 1, overflowY: "auto", minHeight: 0, padding: `0 ${t.space.md}px`, display: "flex", flexDirection: "column", gap: t.space.base }}>
        {isLoading && (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }} aria-hidden="true">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="sentinel-shimmer" style={{ height: 44, borderRadius: t.radius.md }} />
            ))}
          </div>
        )}
        {!isLoading && groups.length === 0 && (
          <span style={{ fontFamily: t.font.body, fontSize: 13, color: t.color.textDim, padding: `8px 4px` }}>
            {search ? "No matches." : "No conversations yet."}
          </span>
        )}
        {groups.map((group) => (
          <div key={group.key} style={{ display: "flex", flexDirection: "column", gap: 2 }}>
            <span style={{ fontFamily: t.font.mono, fontSize: 10, letterSpacing: "0.05em", color: t.color.textDim, padding: `6px 4px 2px` }}>
              {group.key}
            </span>
            {group.items.map((c) => (
              <ConversationRow key={c.id} convo={c} active={c.id === currentId} onOpen={() => open(c.id)} />
            ))}
          </div>
        ))}
      </nav>

      <div style={{ borderTop: `1px solid ${t.color.hairline}`, padding: t.space.md, display: "flex", flexDirection: "column", gap: t.space.sm }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: t.space.sm }}>
          <button
            onClick={() => {
              if (publicKey) void navigator.clipboard.writeText(publicKey.toBase58()).then(() => toast("Address copied"));
            }}
            title="Copy wallet address"
            style={{
              appearance: "none",
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              background: "transparent",
              border: `1px solid ${t.color.hairlineStrong}`,
              borderRadius: t.radius.full,
              color: t.color.text,
              fontFamily: t.font.mono,
              fontSize: 11.5,
              padding: `4px 10px`,
              cursor: "pointer",
              minWidth: 0,
            }}
          >
            <Copy size={10} strokeWidth={1.75} />
            {publicKey ? truncateAddr(publicKey.toBase58()) : "no wallet"}
          </button>
          <DropdownMenuPrimitive.Root>
            <DropdownMenuPrimitive.Trigger asChild>
              <button aria-label="Account menu" style={{ appearance: "none", width: 26, height: 26, display: "grid", placeItems: "center", background: "transparent", border: "none", color: t.color.textDim, cursor: "pointer" }}>
                <ChevronRight size={13} strokeWidth={1.75} />
              </button>
            </DropdownMenuPrimitive.Trigger>
            <DropdownMenuPrimitive.Portal>
              <DropdownMenuPrimitive.Content style={menuContent} side="top" align="end" sideOffset={6}>
                <DropdownMenuPrimitive.Item
                  style={menuItem}
                  onSelect={() => {
                    void disconnect();
                  }}
                >
                  <LogOut size={13} strokeWidth={1.75} /> Disconnect wallet
                </DropdownMenuPrimitive.Item>
                <DropdownMenuPrimitive.Item
                  style={menuItem}
                  onSelect={() => {
                    useUi.getState().setShortcutsOpen(true);
                  }}
                >
                  <Settings size={13} strokeWidth={1.75} /> Keyboard shortcuts
                </DropdownMenuPrimitive.Item>
              </DropdownMenuPrimitive.Content>
            </DropdownMenuPrimitive.Portal>
          </DropdownMenuPrimitive.Root>
        </div>
        {telegram?.connected ? (
          <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontFamily: t.font.mono, fontSize: 11, color: t.color.pass }}>
            <span style={{ width: 6, height: 6, borderRadius: t.radius.full, background: t.color.pass }} /> Telegram connected
          </span>
        ) : (
          <button
            onClick={() => {
              useUi.getState().setAlertsOpen(true);
              setMobileNavOpen(false);
            }}
            style={{
              appearance: "none",
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              background: "transparent",
              border: `1px dashed ${t.color.hairlineStrong}`,
              borderRadius: t.radius.full,
              color: t.color.textMuted,
              fontFamily: t.font.mono,
              fontSize: 11,
              padding: `4px 10px`,
              cursor: "pointer",
              width: "fit-content",
            }}
          >
            <Send size={10} strokeWidth={1.75} /> Telegram not connected
          </button>
        )}
      </div>
    </div>
  );
}

export function Sidebar({ currentId }: { currentId: string | null }) {
  const collapsed = useUi((s) => s.sidebarCollapsed);

  if (collapsed) {
    return (
      <aside
        aria-label="Conversations"
        style={{
          width: app.sidebarCollapsed,
          flexShrink: 0,
          borderRight: `1px solid ${t.color.hairline}`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          padding: `${t.space.md}px 0`,
          gap: t.space.md,
          background: t.color.baseDeep,
        }}
      >
        <button onClick={() => useUi.getState().toggleSidebar()} aria-label="Expand sidebar" style={{ appearance: "none", background: "transparent", border: "none", color: t.color.textDim, cursor: "pointer", display: "grid", placeItems: "center" }}>
          <PanelLeft size={15} strokeWidth={1.75} />
        </button>
        <button
          onClick={() => useUi.getState().setAlertsOpen(true)}
          aria-label="Open alerts"
          style={{ appearance: "none", position: "relative", background: "transparent", border: "none", color: t.color.textMuted, cursor: "pointer", display: "grid", placeItems: "center" }}
        >
          <Bell size={16} strokeWidth={1.75} />
          <AlertsBadge />
        </button>
        <button
          onClick={() => useUi.getState().toggleSidebar()}
          aria-label="Expand conversations"
          style={{ appearance: "none", background: "transparent", border: "none", color: t.color.textMuted, cursor: "pointer", display: "grid", placeItems: "center" }}
        >
          <ChevronRight size={16} strokeWidth={1.75} />
        </button>
      </aside>
    );
  }

  return (
    <aside
      aria-label="Conversations"
      style={{
        width: app.sidebarWidth,
        flexShrink: 0,
        borderRight: `1px solid ${t.color.hairline}`,
        background: t.color.baseDeep,
        height: "100%",
      }}
    >
      <SidebarContent currentId={currentId} />
    </aside>
  );
}

export function AlertsBadge() {
  const { data: alerts } = useAlerts();
  const count = (alerts ?? []).filter((a) => a.status === "active").length;
  if (!count) return null;
  return (
    <span
      style={{
        position: "absolute",
        top: -4,
        right: -6,
        fontFamily: t.font.mono,
        fontSize: 9,
        color: t.color.accent,
        border: `1px solid ${t.color.accentBorder}`,
        background: t.color.accentSoft,
        borderRadius: t.radius.full,
        padding: `0 4px`,
      }}
    >
      {count}
    </span>
  );
}

export function MobileNavDrawer({ currentId }: { currentId: string | null }) {
  const open = useUi((s) => s.mobileNavOpen);
  const setOpen = useUi((s) => s.setMobileNavOpen);
  const reduce = useReducedMotion() ?? false;

  return (
    <DialogPrimitive.Root open={open} onOpenChange={setOpen}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay style={{ position: "fixed", inset: 0, zIndex: 80, background: "rgba(7,8,6,0.7)", backdropFilter: "blur(4px)" }} />
        <DialogPrimitive.Content
          aria-label="Conversations"
          style={{
            position: "fixed",
            zIndex: 81,
            top: 0,
            bottom: 0,
            left: 0,
            width: "min(300px, 86vw)",
            background: t.color.baseDeep,
            borderRight: `1px solid ${t.color.hairlineStrong}`,
            outline: "none",
          }}
        >
          <DialogPrimitive.Title style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clipPath: "inset(50%)" }}>
            Conversations
          </DialogPrimitive.Title>
          <AnimatePresence>
            {open && (
              <motion.div
                initial={reduce ? undefined : { opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.2, ease: t.ease }}
                style={{ height: "100%" }}
              >
                <SidebarContent currentId={currentId} onNavigate={() => setOpen(false)} />
              </motion.div>
            )}
          </AnimatePresence>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

export { ConversationRow };
