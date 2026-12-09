## Technology Stack
- The Sentinel project is Solana-only — never use EVM/Ethereum code or assumptions; Solana wallets (Phantom, Solflare, Backpack via `window.solana`), base58 keys/signatures. Confidence: 0.95

# Taste

## Libraries & Dependencies
- Prefers `jsonwebtoken` over `jose` for JWT work — user explicitly rejected the edge-runtime-safe option ("i dont think anyone use edge so just use jsonwebtoken"); use Node runtime if needed rather than picking edge-compatible libs. Confidence: 0.85

## Styling
- Prefers inline CSS styles in the component (style objects / `CSSProperties`) over separate CSS files or CSS modules — convert any `.module.css` styling to inline styles. Confidence: 0.9

## Workflow & Communication
- Prefers minimal API payloads — send only the fields the backend actually needs (e.g. just `address` and `username`), no extra metadata (wallet name, message, timestamp, signature) unless asked. Confidence: 0.7
- Wants the assistant to strictly follow the user's lead and stay within the explicitly stated scope — do not touch files or layers outside the request (e.g., when building a frontend feature, leave the backend/database alone; the user writes those himself). Confidence: 0.85
- When reverting/undoing changes, keep environment-variable entries in `.env.local` even if the feature they were added for is being removed — the user may want them later. Confidence: 0.7
