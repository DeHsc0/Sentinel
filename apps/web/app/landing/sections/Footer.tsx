import Link from "next/link";
import { t } from "../tokens";
import { Logo } from "../Logo";

const columns = [
  {
    title: "Product",
    links: [
      { label: "Capabilities", href: "#capabilities" },
      { label: "How it works", href: "#how-it-works" },
      { label: "Alerts", href: "#alerts" },
      { label: "Security", href: "#security" },
    ],
  },
  {
    title: "App",
    links: [
      { label: "Open Sentinel", href: "/app" },
      { label: "Log in", href: "/login" },
    ],
  },
  {
    title: "Contact",
    links: [{ label: "Telegram", href: "https://t.me/" }],
  },
];

export function Footer() {
  return (
    <footer style={{ borderTop: `1px solid ${t.color.hairline}`, background: t.color.base }}>
      <div
        style={{
          maxWidth: t.maxWidth,
          margin: "0 auto",
          padding: `${t.space.xxl}px ${t.space.lg}px ${t.space.xl}px`,
          display: "grid",
          gridTemplateColumns: "minmax(0, 6fr) repeat(3, minmax(0, 2fr))",
          gap: t.space.xl,
        }}
        className="sentinel-footer-grid"
      >
        <div style={{ display: "flex", flexDirection: "column", gap: t.space.md }}>
          <Logo />
          <p
            style={{
              margin: 0,
              fontFamily: t.font.body,
              fontSize: 13,
              lineHeight: 1.6,
              color: t.color.textDim,
              maxWidth: "40ch",
            }}
          >
            An AI co-pilot for Solana: research, verification, and alerts.
          </p>
        </div>

        {columns.map((col) => (
          <nav key={col.title} aria-label={col.title} style={{ display: "flex", flexDirection: "column", gap: t.space.md }}>
            <span
              style={{
                fontFamily: t.font.mono,
                fontSize: 11,
                letterSpacing: "0.05em",
                color: t.color.textDim,
              }}
            >
              {col.title}
            </span>
            {col.links.map((l) => (
              <a
                key={l.label}
                href={l.href}
                style={{
                  fontFamily: t.font.body,
                  fontSize: 13.5,
                  color: t.color.textMuted,
                  textDecoration: "none",
                }}
              >
                {l.label}
              </a>
            ))}
          </nav>
        ))}
      </div>

      <div style={{ borderTop: `1px solid ${t.color.hairline}` }}>
        <div
          style={{
            maxWidth: t.maxWidth,
            margin: "0 auto",
            padding: `${t.space.md}px ${t.space.lg}px ${t.space.xl}px`,
            display: "flex",
            justifyContent: "space-between",
            gap: t.space.md,
            flexWrap: "wrap",
            fontFamily: t.font.mono,
            fontSize: 11.5,
            color: t.color.textDim,
          }}
        >
          <span>© {new Date().getFullYear()} LongTail Sentinel</span>
          <span>Nothing here is financial advice. Tokens on Solana can go to zero.</span>
          <Link href="/app" style={{ color: t.color.textMuted, textDecoration: "none" }}>
            /app
          </Link>
        </div>
      </div>
    </footer>
  );
}
