"use client";

import * as React from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Highlight, themes } from "prism-react-renderer";
import { Check, Copy } from "lucide-react";
import { t } from "../../landing/tokens";

/* Rich agent output: GFM tables scroll horizontally on narrow columns,
   code blocks render with prism and a copy button. */

function CopyBtn({ text }: { text: string }) {
  const [copied, setCopied] = React.useState(false);
  return (
    <button
      aria-label="Copy code"
      onClick={() => {
        void navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 1200);
      }}
      style={{
        appearance: "none",
        background: "transparent",
        border: `1px solid ${t.color.hairlineStrong}`,
        borderRadius: t.radius.sm,
        color: t.color.textMuted,
        width: 24,
        height: 24,
        display: "grid",
        placeItems: "center",
        cursor: "pointer",
        flexShrink: 0,
      }}
    >
      {copied ? <Check size={12} strokeWidth={2} style={{ color: t.color.pass }} /> : <Copy size={12} strokeWidth={1.75} />}
    </button>
  );
}

export function Markdown({ text }: { text: string }) {
  return (
    <div
      style={{
        fontFamily: t.font.body,
        fontSize: 14.5,
        lineHeight: 1.65,
        color: t.color.text,
        wordBreak: "break-word",
      }}
    >
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          p: ({ children }) => <p style={{ margin: `0 0 ${t.space.md}px`, maxWidth: "72ch" }}>{children}</p>,
          h1: ({ children }) => (
            <h1 style={{ margin: `${t.space.lg}px 0 ${t.space.md}px`, fontFamily: t.font.display, fontSize: 20, fontWeight: 630, letterSpacing: "-0.02em" }}>{children}</h1>
          ),
          h2: ({ children }) => (
            <h2 style={{ margin: `${t.space.lg}px 0 ${t.space.md}px`, fontFamily: t.font.display, fontSize: 17, fontWeight: 630, letterSpacing: "-0.02em" }}>{children}</h2>
          ),
          h3: ({ children }) => (
            <h3 style={{ margin: `${t.space.base}px 0 ${t.space.sm}px`, fontFamily: t.font.display, fontSize: 15.5, fontWeight: 620, letterSpacing: "-0.01em" }}>{children}</h3>
          ),
          ul: ({ children }) => <ul style={{ margin: `0 0 ${t.space.md}px`, padding: `0 0 0 ${t.space.lg}px`, display: "flex", flexDirection: "column", gap: 6 }}>{children}</ul>,
          ol: ({ children }) => <ol style={{ margin: `0 0 ${t.space.md}px`, padding: `0 0 0 ${t.space.lg}px`, display: "flex", flexDirection: "column", gap: 6 }}>{children}</ol>,
          li: ({ children }) => <li style={{ color: t.color.textMuted, fontSize: 14, lineHeight: 1.6 }}>{children}</li>,
          a: ({ href, children }) => (
            <a href={href} target="_blank" rel="noopener noreferrer" style={{ color: t.color.accent, textDecoration: "underline", textUnderlineOffset: 3 }}>{children}</a>
          ),
          strong: ({ children }) => <strong style={{ color: t.color.text, fontWeight: 600 }}>{children}</strong>,
          table: ({ children }) => (
            <div className="sentinel-md-table" style={{ overflowX: "auto", margin: `0 0 ${t.space.md}px`, border: `1px solid ${t.color.hairline}`, borderRadius: t.radius.md }}>
              <table style={{ borderCollapse: "collapse", fontSize: 13, minWidth: "100%" }}>{children}</table>
            </div>
          ),
          thead: ({ children }) => <thead style={{ background: t.color.surface2 }}>{children}</thead>,
          th: ({ children }) => (
            <th style={{ textAlign: "left", padding: `8px 12px`, borderBottom: `1px solid ${t.color.hairlineStrong}`, fontFamily: t.font.mono, fontSize: 11.5, color: t.color.textMuted, fontWeight: 500, whiteSpace: "nowrap" }}>{children}</th>
          ),
          td: ({ children }) => (
            <td style={{ padding: `8px 12px`, borderBottom: `1px solid ${t.color.hairline}`, fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" }}>{children}</td>
          ),
          code: (props) => {
            const { className, children } = props as { className?: string; children?: React.ReactNode };
            const raw = String(children ?? "").replace(/\n$/, "");
            const match = /language-(\w+)/.exec(className ?? "");
            if (!match && !raw.includes("\n")) {
              return (
                <code style={{ fontFamily: t.font.mono, fontSize: 12.5, background: "rgba(233,235,226,0.07)", border: `1px solid ${t.color.hairline}`, borderRadius: t.radius.xs, padding: "1px 6px" }}>{raw}</code>
              );
            }
            return (
              <div style={{ margin: `0 0 ${t.space.md}px`, border: `1px solid ${t.color.hairlineStrong}`, borderRadius: t.radius.md, overflow: "hidden", background: t.color.baseDeep }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: `6px 12px`, borderBottom: `1px solid ${t.color.hairline}` }}>
                  <span style={{ fontFamily: t.font.mono, fontSize: 11, color: t.color.textDim }}>{match?.[1] ?? "text"}</span>
                  <CopyBtn text={raw} />
                </div>
                <Highlight theme={themes.vsDark} code={raw || " "} language={(match?.[1] ?? "text") as never}>
                  {({ tokens, getLineProps, getTokenProps }) => (
                    <pre style={{ margin: 0, padding: `12px 14px`, overflowX: "auto", fontSize: 12.5, lineHeight: 1.6, background: "transparent", fontFamily: t.font.mono }}>
                      {tokens.map((line, i) => (
                        <div key={i} {...getLineProps({ line })}>
                          {line.map((token, k) => (
                            <span key={k} {...getTokenProps({ token })} />
                          ))}
                        </div>
                      ))}
                    </pre>
                  )}
                </Highlight>
              </div>
            );
          },
        }}
      >
        {text}
      </ReactMarkdown>
    </div>
  );
}
