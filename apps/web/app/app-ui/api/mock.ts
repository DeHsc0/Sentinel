import type {
  ActionConfirmationData,
  Alert,
  ChatMessage,
  Conversation,
  SentinelApi,
  StreamEvent,
  TokenRiskData,
  TelegramStatus,
  WalletScanData,
} from "./types";

/* ============================================================================
   SAMPLE DATA — mock adapter. Nothing in this file represents real market,
   wallet, or alert data. It exists so the interface can be built and reviewed
   before every backend endpoint ships. Never present this data as real.
   ========================================================================== */

const SAMPLE_TOKEN_RISK: TokenRiskData = {
  type: "tokenRisk",
  name: "Slurp",
  ticker: "SLRP",
  mint: "SLRpXfA9mQo7dK2vLb4nZ8uYt3wRj5eHc6gPq1NxB",
  price: 0.00421,
  marketCap: 8_400_000,
  volume24h: 1_200_000,
  liquidity: 310_000,
  holders: 12_408,
  top10SharePct: 61,
  holderShares: [17.2, 11.4, 8.9, 6.8, 5.4, 4.3, 3.2, 2.1, 1.9, 1.6],
  mintAuthority: "revoked",
  freezeAuthority: "revoked",
  riskNote: "Elevated risk factors found: high volatility and a concentrated top-10. Authorities revoked, liquidity reported.",
  sources: {
    price: "coingecko",
    marketCap: "coingecko",
    volume24h: "coingecko",
    liquidity: "coingecko",
    holders: "on-chain",
    authorities: "on-chain",
    top10SharePct: "on-chain",
  },
};

const SAMPLE_WALLET_SCAN: WalletScanData = {
  type: "walletScan",
  address: "7xKpXfA9mQo7dK2vLb4nZ8uYt3wRj5eHc6gPq1NxB",
  totalValueUsd: 2_142.5,
  holdings: [
    { symbol: "SOL", mint: "So11111111111111111111111111111111111111112", amount: 14.2, valueUsd: 1_412.4, sharePct: 65.9, risk: "pass", note: "Native SOL" },
    { symbol: "JUP", mint: "JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN", amount: 3_100, valueUsd: 341.0, sharePct: 15.9, risk: "pass", note: "Liquid, deep markets" },
    { symbol: "SLRP", mint: "SLRpXfA9mQo7dK2vLb4nZ8uYt3wRj5eHc6gPq1NxB", amount: 24_500, valueUsd: 103.1, sharePct: 4.8, risk: "warn", note: "Top-10 holders 61% of supply" },
    { symbol: "DOGE2", mint: "D0GE2xfA9mQo7dK2vLb4nZ8uYt3wRj5eHc6gPq1NxB", amount: 40_000_000, valueUsd: 12.6, sharePct: 0.6, risk: "risk", note: "Mint authority active, $4K liquidity" },
    { symbol: "USDC", mint: "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v", amount: 273.4, valueUsd: 273.4, sharePct: 12.8, risk: "pass", note: "Stable" },
  ],
};

const SAMPLE_SWAP_CONFIRM: ActionConfirmationData = {
  type: "actionConfirmation",
  action: "Swap 1.00 SOL for about 234.5 SLRP through Jupiter.",
  preview: {
    kind: "swap",
    type: "swapPreview",
    inputSymbol: "SOL",
    inputAmount: 1.0,
    outputSymbol: "SLRP",
    outputAmount: 234.5,
    route: "Jupiter",
    priceImpactPct: 0.42,
    slippagePct: 0.5,
    networkFeeSol: 0.00005,
  },
  signerWallet: "7xKpXfA9mQo7dK2vLb4nZ8uYt3wRj5eHc6gPq1NxB",
  state: "proposed",
};

const minutesAgo = (m: number) => new Date(Date.now() - m * 60_000).toISOString();
const hoursAgo = (h: number) => minutesAgo(h * 60);
const daysAgo = (d: number) => hoursAgo(d * 24);

const SAMPLE_CONVERSATIONS: Conversation[] = [
  { id: "conv-1", title: "SLRP risk assessment", createdAt: minutesAgo(24), pinned: true },
  { id: "conv-2", title: "Wallet exposure scan", createdAt: hoursAgo(3) },
  { id: "conv-3", title: "Alert on top-10 consolidation", createdAt: hoursAgo(26) },
  { id: "conv-4", title: "Jupiter swap sizing question", createdAt: daysAgo(3) },
  { id: "conv-5", title: "sloppy.sol domain lookup", createdAt: daysAgo(9) },
  { id: "conv-6", title: "Magic Eden listing for Degradees", createdAt: daysAgo(15) },
];

const SAMPLE_MESSAGES: Record<string, ChatMessage[]> = {
  "conv-1": [
    {
      id: "m1-user",
      role: "user",
      parts: [{ type: "text", text: "Run due diligence on SLRP — mint SLRpXfA9mQo7dK2vLb4nZ8uYt3wRj5eHc6gPq1NxB" }],
      createdAt: minutesAgo(30),
    },
    {
      id: "m1-agent",
      role: "agent",
      parts: [
        { type: "tool", id: "t1", tool: "CoinGecko · Token data", status: "done", summary: "price, market cap, volume, liquidity", output: '{"price":0.00421,"marketCap":8400000,"volume24h":1200000,"liquidity":310000}' },
        { type: "tool", id: "t2", tool: "On-chain · Mint authority", status: "done", summary: "authority revoked", output: '{"mintAuthority":null,"freezeAuthority":null}' },
        { type: "tool", id: "t3", tool: "On-chain · Holder distribution", status: "done", summary: "12,408 holders, top-10 at 61%" },
        { type: "data", data: SAMPLE_TOKEN_RISK },
        { type: "markdown", text: "Summary above is assembled from CoinGecko market data and on-chain reads. The top-10 share is the standout number; everything else looks routine for a small-cap Solana memecoin." },
        { type: "suggestions", items: ["Set an alert if top-10 holders exceed 60%", "Compare liquidity against 24h volume"] },
      ],
      createdAt: minutesAgo(29),
    },
  ],
  "conv-2": [
    {
      id: "m2-user",
      role: "user",
      parts: [{ type: "text", text: "Scan my wallet for risky tokens" }],
      createdAt: hoursAgo(4),
    },
    {
      id: "m2-agent",
      role: "agent",
      parts: [
        { type: "tool", id: "t4", tool: "On-chain · Token accounts", status: "done", summary: "5 fungible positions found" },
        { type: "tool", id: "t5", tool: "CoinGecko · Prices", status: "done", summary: "5/5 priced, 1 stale by 4h" },
        { type: "data", data: SAMPLE_WALLET_SCAN },
        { type: "markdown", text: "One position carries real risk: DOGE2 has an active mint authority and thin liquidity. SLRP is watch-list, not urgent." },
        { type: "suggestions", items: ["Alert me if DOGE2 liquidity drops further", "What share of my portfolio is in risky tokens?"] },
      ],
      createdAt: hoursAgo(4),
    },
  ],
  "conv-3": [
    {
      id: "m3-user",
      role: "user",
      parts: [{ type: "text", text: "Alert me if SLRP's top-10 holders consolidate further" }],
      createdAt: hoursAgo(27),
    },
    {
      id: "m3-agent",
      role: "agent",
      parts: [
        { type: "data", data: { type: "alertCreated", alertId: "al-2", condition: { metric: "holder-concentration", target: "SLRpXfA9mQo7dK2vLb4nZ8uYt3wRj5eHc6gPq1NxB", threshold: "> 60% of supply", cooldownMinutes: 120 }, channel: "telegram" } },
        { type: "markdown", text: "Rule saved. You will get one Telegram message per trigger, subject to the 2-hour cooldown." },
      ],
      createdAt: hoursAgo(27),
    },
  ],
  "conv-4": [
    {
      id: "m4-user",
      role: "user",
      parts: [{ type: "text", text: "Swap 1 SOL to SLRP with a safe size and slippage" }],
      createdAt: daysAgo(3),
    },
    {
      id: "m4-agent",
      role: "agent",
      parts: [
        { type: "data", data: SAMPLE_SWAP_CONFIRM },
        { type: "markdown", text: "Nothing moves until you sign. Reject if the numbers changed since you asked." },
      ],
      createdAt: daysAgo(3),
    },
  ],
  "conv-5": [
    { id: "m5-user", role: "user", parts: [{ type: "text", text: "Who owns sloppy.sol?" }], createdAt: daysAgo(9) },
    {
      id: "m5-agent",
      role: "agent",
      parts: [
        { type: "entity", kind: "domain", value: "sloppy.sol" },
        { type: "markdown", text: "Resolves to `7xKp…d9Ff`. Owner record fetched from the SNS registry on-chain." },
      ],
      createdAt: daysAgo(9),
    },
  ],
  "conv-6": [],
};

const SAMPLE_ALERTS: Alert[] = [
  {
    id: "al-1",
    title: "SLRP top-10 concentration",
    description: "Fires when the top-10 holders of SLRp…1NxB exceed 60% of supply. One Telegram message per trigger, 2h cooldown.",
    status: "active",
    createdAt: daysAgo(2),
  },
  {
    id: "al-2",
    title: "DOGE2 liquidity floor",
    description: "Fires when liquidity on DOGE2 drops more than 30% from its 24h average.",
    status: "inactive",
    createdAt: daysAgo(4),
  },
  {
    id: "al-3",
    title: "Wallet outflow watch",
    description: "Fires when 7xKp…NxB sends more than 5 SOL in a single transaction.",
    status: "active",
    createdAt: daysAgo(1),
  },
];

export const mockApi: SentinelApi = {
  async listConversations() {
    await delay(300);
    return [...SAMPLE_CONVERSATIONS];
  },
  async listMessages(conversationId) {
    await delay(350);
    return [...(SAMPLE_MESSAGES[conversationId] ?? [])];
  },
  async deleteConversation(id) {
    await delay(200);
    const i = SAMPLE_CONVERSATIONS.findIndex((c) => c.id === id);
    if (i >= 0) SAMPLE_CONVERSATIONS.splice(i, 1);
    delete SAMPLE_MESSAGES[id];
  },
  async renameConversation(id, title) {
    await delay(150);
    const c = SAMPLE_CONVERSATIONS.find((x) => x.id === id);
    if (c) c.title = title;
  },
  async pinConversation(id, pinned) {
    await delay(150);
    const c = SAMPLE_CONVERSATIONS.find((x) => x.id === id);
    if (c) c.pinned = pinned;
  },
  streamQuery(conversationId, userQuery, handlers) {
    let cancelled = false;
    const key = conversationId ?? `mock-new-${Date.now()}`;
    (async () => {
      await delay(300);
      if (cancelled) return;
      /* The real backend emits the resolved conversation id as the first event. */
      handlers.onEvent({ type: "meta", conversationId: key });
      const lower = userQuery.toLowerCase();
      if (lower.includes("slrp") || lower.includes("token") || lower.includes("due diligence")) {
        for (const ev of [
          { type: "intent", name: "coingecko_execute", intent: "Reading CoinGecko market data for the requested token" },
          { type: "token", content: "Reading " },
          { type: "token", content: "CoinGecko " },
          { type: "token", content: "market data…" },
        ] as StreamEvent[]) handlers.onEvent(ev);
        await delay(700);
        if (cancelled) return;
        handlers.onEvent({ type: "intent", name: "GET_TOKEN_DATA", intent: "Verifying on-chain authorities" });
        await delay(700);
        if (cancelled) return;
        handlers.onDone();
        /* In mock mode the full sample answer (tool cards + risk card) is already
           in SAMPLE_MESSAGES; a reload after this point shows it. */
        SAMPLE_MESSAGES[key] = [
          {
            id: `mock-${Date.now()}-user`,
            role: "user",
            parts: [{ type: "text", text: userQuery }],
            createdAt: new Date().toISOString(),
          },
          {
            id: `mock-${Date.now()}-agent`,
            role: "agent",
            parts: [
              { type: "tool", id: `t-${Date.now()}`, tool: "CoinGecko · Token data", status: "done", summary: "sample lookup" },
              { type: "data", data: SAMPLE_TOKEN_RISK },
              { type: "markdown", text: "Sample response assembled from the mock adapter." },
              { type: "suggestions", items: ["Set an alert on this", "Scan my wallet for similar risks"] },
            ],
            createdAt: new Date().toISOString(),
          },
        ];
        return;
      }
      for (const ev of [
        { type: "intent", name: "coingecko_execute", intent: "Working out what data this question needs" },
        { type: "token", content: "Sample " },
        { type: "token", content: "answer from " },
        { type: "token", content: "the mock adapter." },
      ] as StreamEvent[]) handlers.onEvent(ev);
      handlers.onDone();
      SAMPLE_MESSAGES[key] = [
        { id: `mock-${Date.now()}-user`, role: "user", parts: [{ type: "text", text: userQuery }], createdAt: new Date().toISOString() },
        { id: `mock-${Date.now()}-agent`, role: "agent", parts: [{ type: "markdown", text: "Sample answer from the mock adapter." }], createdAt: new Date().toISOString() },
      ];
    })();
    return () => {
      cancelled = true;
    };
  },
  async pollPendingSign() {
    return { pending: false };
  },
  async submitSignedTransaction() {
    return { signature: "SAMPLESIGNATURE5dK2vLb4nZ8uYt3wRj5eHc6gPq1NxB" };
  },
  async submitDeclined() {},
  async listAlerts() {
    await delay(250);
    return [...SAMPLE_ALERTS];
  },
  async telegramStatus() {
    return { connected: telegramConnected, handle: telegramConnected ? "@you" : undefined };
  },
  async telegramLinkToken() {
    await delay(200);
    return "SAMPLELINKTOKEN";
  },
  async appStatus() {
    return {
      sources: [
        { label: "CoinGecko", live: true },
        { label: "On-chain", live: true },
      ],
    };
  },
};

let telegramConnected = false;
export function setMockTelegramConnected(v: boolean) {
  telegramConnected = v;
}

function delay(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}
