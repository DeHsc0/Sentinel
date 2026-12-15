"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Command } from "cmdk";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { Bell, MessageSquare, Plus, Send, Keyboard } from "lucide-react";
import { t } from "../../landing/tokens";
import { useConversations, useTelegram } from "../lib/query";
import { useUi } from "../stores/ui";
import { relTime } from "../lib/format";

export function CommandPalette({ currentId }: { currentId: string | null }) {
  const open = useUi((s) => s.paletteOpen);
  const setOpen = useUi((s) => s.setPaletteOpen);
  const setAlertsOpen = useUi((s) => s.setAlertsOpen);
  const setShortcutsOpen = useUi((s) => s.setShortcutsOpen);
  const router = useRouter();
  const { data: conversations } = useConversations();
  const { data: telegram } = useTelegram();

  const run = (fn: () => void) => {
    setOpen(false);
    fn();
  };

  return (
    <DialogPrimitive.Root open={open} onOpenChange={setOpen}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay style={{ position: "fixed", inset: 0, zIndex: 90, background: "rgba(7,8,6,0.72)", backdropFilter: "blur(4px)" }} />
        <DialogPrimitive.Content
          aria-label="Command palette"
          style={{
            position: "fixed",
            zIndex: 91,
            top: "18%",
            left: "50%",
            transform: "translateX(-50%)",
            width: "min(520px, calc(100vw - 32px))",
            background: t.color.surface,
            border: `1px solid ${t.color.hairlineStrong}`,
            borderRadius: t.radius.xl,
            overflow: "hidden",
            outline: "none",
            boxShadow: "0 24px 64px rgba(0,0,0,0.55)",
          }}
        >
          <DialogPrimitive.Title style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clipPath: "inset(50%)" }}>
            Command palette
          </DialogPrimitive.Title>
          <Command
            label="Command palette"
            className="sentinel-palette"
            style={{ display: "flex", flexDirection: "column" }}
          >
            <Command.Input
              placeholder="Search conversations and actions…"
              style={{
                width: "100%",
                background: "transparent",
                border: "none",
                outline: "none",
                padding: `14px 16px`,
                color: t.color.text,
                fontFamily: t.font.body,
                fontSize: 14,
                borderBottom: `1px solid ${t.color.hairline}`,
              }}
            />
            <Command.List
              className="sentinel-scroll"
              style={{ maxHeight: 340, overflowY: "auto", padding: 8 }}
            >
              <Command.Empty style={{ fontFamily: t.font.body, fontSize: 13, color: t.color.textDim, padding: `12px 8px` }}>
                Nothing matches.
              </Command.Empty>
              <Command.Group heading="Actions" style={{ padding: 0 }}>
                <PaletteItem onSelect={() => run(() => router.push("/app"))} icon={<Plus size={13} strokeWidth={1.75} />} label="New conversation" hint="⌘K" />
                <PaletteItem onSelect={() => run(() => setAlertsOpen(true))} icon={<Bell size={13} strokeWidth={1.75} />} label="Open alerts" />
                {!telegram?.connected && (
                  <PaletteItem onSelect={() => run(() => setAlertsOpen(true))} icon={<Send size={13} strokeWidth={1.75} />} label="Connect Telegram" />
                )}
                <PaletteItem onSelect={() => run(() => setShortcutsOpen(true))} icon={<Keyboard size={13} strokeWidth={1.75} />} label="Keyboard shortcuts" hint="?" />
              </Command.Group>
              <Command.Group heading="Conversations" style={{ padding: 0 }}>
                {(conversations ?? []).slice(0, 12).map((c) => (
                  <PaletteItem
                    key={c.id}
                    onSelect={() => run(() => router.push(`/app/c/${c.id}`))}
                    icon={<MessageSquare size={13} strokeWidth={1.75} />}
                    label={c.title}
                    hint={c.id === currentId ? "open" : relTime(c.createdAt)}
                    active={c.id === currentId}
                  />
                ))}
              </Command.Group>
            </Command.List>
          </Command>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

function PaletteItem({
  onSelect,
  icon,
  label,
  hint,
  active,
}: {
  onSelect: () => void;
  icon: React.ReactNode;
  label: string;
  hint?: string;
  active?: boolean;
}) {
  return (
    <Command.Item
      onSelect={onSelect}
      className="sentinel-palette-item"
      style={{
        display: "flex",
        alignItems: "center",
        gap: 10,
        padding: `8px 10px`,
        borderRadius: t.radius.md,
        fontFamily: t.font.body,
        fontSize: 13.5,
        color: active ? t.color.text : t.color.textMuted,
        cursor: "pointer",
      }}
    >
      <span style={{ color: t.color.textDim, display: "grid", placeItems: "center" }}>{icon}</span>
      <span style={{ flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{label}</span>
      {hint && <span style={{ fontFamily: t.font.mono, fontSize: 10.5, color: t.color.textDim, flexShrink: 0 }}>{hint}</span>}
    </Command.Item>
  );
}

/* ------------------------------- Shortcuts dialog -------------------------- */

const shortcutRows: [string, string][] = [
  ["⌘K / Ctrl+K", "New conversation"],
  ["⌘⇧K / Ctrl+Shift+K", "Command palette"],
  ["/", "Focus composer"],
  ["Enter", "Send message"],
  ["Shift+Enter", "New line in composer"],
  ["?", "This dialog"],
];

export function ShortcutsDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay style={{ position: "fixed", inset: 0, zIndex: 90, background: "rgba(7,8,6,0.72)", backdropFilter: "blur(4px)" }} />
        <DialogPrimitive.Content
          aria-label="Keyboard shortcuts"
          style={{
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
          }}
        >
          <DialogPrimitive.Title style={{ margin: `0 0 ${t.space.base}px`, fontFamily: t.font.display, fontSize: 17, fontWeight: 620, letterSpacing: "-0.02em" }}>
            Keyboard shortcuts
          </DialogPrimitive.Title>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {shortcutRows.map(([keys, action]) => (
              <div key={keys} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: t.space.md }}>
                <kbd
                  style={{
                    fontFamily: t.font.mono,
                    fontSize: 11,
                    color: t.color.text,
                    background: t.color.surface2,
                    border: `1px solid ${t.color.hairlineStrong}`,
                    borderRadius: t.radius.sm,
                    padding: `3px 8px`,
                    whiteSpace: "nowrap",
                  }}
                >
                  {keys}
                </kbd>
                <span style={{ fontFamily: t.font.body, fontSize: 13, color: t.color.textMuted }}>{action}</span>
              </div>
            ))}
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
