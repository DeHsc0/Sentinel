import { KeyRound, PenLine, TriangleAlert } from "lucide-react";
import { t } from "../tokens";
import { Section, SectionHead } from "../primitives";

const items = [
  {
    icon: KeyRound,
    title: "Non-custodial by design",
    body: "The agent never holds your keys. Login proves you own the wallet; it grants no spending power.",
  },
  {
    icon: PenLine,
    title: "Your signature is the gate",
    body: "Every action that moves funds or creates on-chain state needs your signature in your wallet. Read the request, then decide.",
  },
  {
    icon: TriangleAlert,
    title: "Honest about limits",
    body: "If data is missing, a tool fails, or something looks risky, the agent says so directly. No invented numbers, no blind confidence.",
  },
];

export function Security() {
  return (
    <Section id="security">
      <SectionHead
        index="04 / security & control"
        title="Custody stays where it belongs."
        lead="Sentinel is a research and execution assistant, not a fund manager. These three facts hold no matter what you ask it."
      />

      <div style={{ marginTop: t.space.xxl, display: "flex", flexDirection: "column" }}>
        {items.map((item, i) => (
          <div
            key={item.title}
            style={{
              display: "grid",
              gridTemplateColumns: "48px 1fr",
              gap: t.space.lg,
              alignItems: "start",
              padding: `${t.space.xl}px 0`,
              borderTop: i === 0 ? `1px solid ${t.color.hairline}` : undefined,
              borderBottom: `1px solid ${t.color.hairline}`,
            }}
          >
            <item.icon
              size={20}
              strokeWidth={1.5}
              aria-hidden="true"
              style={{ color: t.color.accent, marginTop: 2 }}
            />
            <div style={{ display: "grid", gridTemplateColumns: "minmax(0,1fr)", gap: t.space.sm, maxWidth: 760 }}>
              <h3
                style={{
                  margin: 0,
                  fontFamily: t.font.display,
                  fontSize: t.size.h3,
                  fontWeight: 620,
                  letterSpacing: "-0.02em",
                  color: t.color.text,
                }}
              >
                {item.title}
              </h3>
              <p
                style={{
                  margin: 0,
                  fontFamily: t.font.body,
                  fontSize: 14.5,
                  lineHeight: 1.65,
                  color: t.color.textMuted,
                }}
              >
                {item.body}
              </p>
            </div>
          </div>
        ))}
      </div>
    </Section>
  );
}
