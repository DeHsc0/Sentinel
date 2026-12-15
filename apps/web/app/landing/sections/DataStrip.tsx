import { t } from "../tokens";
import { SourceTag } from "../primitives";

export function DataStrip() {
  return (
    <section
      style={{
        borderTop: `1px solid ${t.color.hairline}`,
        borderBottom: `1px solid ${t.color.hairline}`,
        background: t.color.baseDeep,
      }}
    >
      <div
        style={{
          maxWidth: t.maxWidth,
          margin: "0 auto",
          padding: `${t.space.xxxl}px ${t.space.lg}px`,
          display: "grid",
          gridTemplateColumns: "minmax(0, 7fr) minmax(0, 4fr)",
          gap: t.space.xxxl,
          alignItems: "center",
        }}
        className="sentinel-datastrip"
      >
        <div style={{ display: "flex", flexDirection: "column", gap: t.space.md }}>
          <h2
            style={{
              margin: 0,
              fontFamily: t.font.display,
              fontSize: "clamp(22px, 3vw, 32px)",
              fontWeight: 620,
              letterSpacing: "-0.025em",
              lineHeight: 1.15,
              color: t.color.text,
            }}
          >
            Market data from CoinGecko. Critical facts verified on-chain.
          </h2>
          <p
            style={{
              margin: 0,
              fontFamily: t.font.body,
              fontSize: 15,
              lineHeight: 1.65,
              color: t.color.textMuted,
              maxWidth: "62ch",
            }}
          >
            Every number in an answer carries a source label. Prices and volumes come from
            CoinGecko. Mint and freeze authorities, balances and holder concentration are read
            from the chain itself. If a source is missing, the answer says so instead of guessing.
          </p>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: t.space.md }}>
          <div style={{ display: "flex", flexWrap: "wrap", gap: t.space.sm }}>
            <SourceTag source="coingecko" />
            <SourceTag source="on-chain" />
          </div>
          <ul
            style={{
              margin: 0,
              padding: 0,
              listStyle: "none",
              display: "flex",
              flexDirection: "column",
              gap: t.space.sm,
              fontFamily: t.font.mono,
              fontSize: 12.5,
              color: t.color.textMuted,
            }}
          >
            {[
              "prices · market cap · volume · liquidity — CoinGecko",
              "mint & freeze authority — Solana RPC",
              "holder distribution — on-chain accounts",
              "routes & quotes — Jupiter",
            ].map((line) => (
              <li key={line} style={{ display: "flex", gap: t.space.md }}>
                <span style={{ color: t.color.accent }}>›</span>
                {line}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
