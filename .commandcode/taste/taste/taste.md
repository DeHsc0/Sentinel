# Taste
- Prefers `jsonwebtoken` over `jose` for JWT work — user explicitly rejected the edge-runtime-safe option ("i dont think anyone use edge so just use jsonwebtoken"); use Node runtime if needed rather than picking edge-compatible libs. Confidence: 0.85
- Prefers inline CSS styles in the component (style objects / `CSSProperties`) over separate CSS files or CSS modules — convert any `.module.css` styling to inline styles. Confidence: 0.9
- Prefers minimal API payloads — send only the fields the backend actually needs (e.g. just `address` and `username`), no extra metadata (wallet name, message, timestamp, signature) unless asked. Confidence: 0.7
- Wants the assistant to strictly follow the user's lead and stay within the explicitly stated scope — do not touch files or layers outside the request (e.g., when building a frontend feature, leave the backend/database alone; the user writes those himself). He repeats the constraint when it is violated ("i told you i dont want you to touch anything else that the frontend"), so treat a stated scope limit as absolute and re-read it before editing any file. Confidence: 0.9
- When reverting/undoing changes, keep environment-variable entries in `.env.local` even if the feature they were added for is being removed — the user may want them later. Confidence: 0.7
- Wants `bun run build` run periodically as a check after making changes ("next time to time check do bun run build"), not just typechecking. Confidence: 0.9
- Wants every completed task to end with a short report of how many files were changed (and which). Confidence: 0.9
