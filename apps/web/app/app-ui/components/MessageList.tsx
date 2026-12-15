"use client";

import * as React from "react";
import { Virtuoso, VirtuosoHandle } from "react-virtuoso";
import { motion, AnimatePresence } from "motion/react";
import { ArrowDown } from "lucide-react";
import { t } from "../../landing/tokens";
import type { ChatMessage } from "../api/types";
import { Message } from "./Message";

/* Virtualized message list. followOutput keeps the user pinned to the latest
   token until they scroll up; then a "Jump to latest" pill appears. */

export type SignRequest = {
  onConfirm: () => void;
  onReject: () => void;
  busy?: boolean;
} | null;

export function MessageList({
  messages,
  streamingId,
  statusLine,
  signRequest,
  reduceMotion,
}: {
  messages: ChatMessage[];
  streamingId?: string;
  statusLine?: string | null;
  signRequest?: SignRequest;
  reduceMotion: boolean;
}) {
  const [atBottom, setAtBottom] = React.useState(true);
  const ref = React.useRef<VirtuosoHandle>(null);

  React.useEffect(() => {
    if (atBottom) ref.current?.scrollToIndex({ index: messages.length - 1, align: "end", behavior: reduceMotion ? "auto" : "smooth" });
  }, [messages.length, atBottom, reduceMotion]);

  if (messages.length === 0) return null;

  return (
    <div style={{ position: "relative", flex: 1, minHeight: 0 }}>
      <Virtuoso
        ref={ref}
        data={messages}
        followOutput={reduceMotion ? "auto" : "smooth"}
        atBottomStateChange={setAtBottom}
        increaseViewportBy={{ top: 400, bottom: 600 }}
        itemContent={(index, message) => (
          <div style={{ padding: `${t.space.md}px 0` }}>
            <Message
              message={message}
              streaming={message.id === streamingId}
              statusLine={message.id === streamingId ? statusLine : undefined}
              confirmation={
                message.parts.some((p) => p.type === "data" && p.data.type === "actionConfirmation" && p.data.state === "proposed")
                  ? signRequest ?? undefined
                  : undefined
              }
            />
          </div>
        )}
        components={{
          Header: () => <div style={{ height: t.space.md }} />,
          Footer: () => <div style={{ height: t.space.xl }} />,
        }}
        style={{ height: "100%", overflowX: "hidden" }}
        role="log"
      />
      <div aria-live="polite" aria-atomic="false" style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clipPath: "inset(50%)" }}>
        {streamingId ? "Agent is responding" : ""}
      </div>
      <AnimatePresence>
        {!atBottom && (
          <motion.button
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.18, ease: t.ease }}
            onClick={() => ref.current?.scrollToIndex({ index: messages.length - 1, align: "end", behavior: reduceMotion ? "auto" : "smooth" })}
            style={{
              position: "absolute",
              bottom: 16,
              left: "50%",
              transform: "translateX(-50%)",
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              padding: `6px 14px`,
              borderRadius: t.radius.full,
              background: t.color.surface3,
              border: `1px solid ${t.color.hairlineStrong}`,
              color: t.color.text,
              fontFamily: t.font.mono,
              fontSize: 12,
              cursor: "pointer",
              boxShadow: "0 8px 24px rgba(0,0,0,0.5)",
            }}
          >
            <ArrowDown size={12} strokeWidth={2} /> Jump to latest
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
