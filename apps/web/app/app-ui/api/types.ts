/* Typed contract between the UI and the backend. The real endpoints and the
   sample-data mock both implement these interfaces; swap them in api/index.ts. */

export type Conversation = {
  id: string;
  title: string;
  createdAt: string; // ISO
  pinned?: boolean;
};

export type SourceLabel = "coingecko" | "on-chain";

export type SourceTagPart = {
  type: "source";
  source: SourceLabel;
  tool?: string;
  fetchedAt?: string;
};

export type EntityPart = {
  type: "entity";
  kind: "mint" | "wallet" | "signature" | "domain";
  value: string;
};

export type ToolCallPart = {
  type: "tool";
  id: string;
  tool: string; // adapter-level human label, e.g. "CoinGecko · Token data"
  status: "queued" | "running" | "done" | "failed";
  summary?: string;
  error?: string;
  input?: string;
  output?: string;
};

/* Structured result payloads. Rendered by the matching card components. */
export type TokenRiskData = {
  type: "tokenRisk";
  name: string;
  ticker: string;
  mint: string;
  price: number;
  marketCap: number;
  volume24h: number;
  liquidity: number;
  holders: number;
  top10SharePct: number;
  holderShares: number[]; // largest first, % of supply
  mintAuthority: "revoked" | "active";
  freezeAuthority: "revoked" | "active";
  riskNote: string;
  sources: Partial<Record<"price" | "marketCap" | "volume24h" | "liquidity" | "holders" | "authorities" | "top10SharePct", SourceLabel>>;
};

export type WalletHolding = {
  symbol: string;
  mint: string;
  amount: number;
  valueUsd: number;
  sharePct: number;
  risk: "pass" | "warn" | "risk";
  note: string;
};

export type WalletScanData = {
  type: "walletScan";
  address: string;
  totalValueUsd: number;
  holdings: WalletHolding[];
};

export type SwapPreviewData = {
  type: "swapPreview";
  inputSymbol: string;
  inputAmount: number;
  outputSymbol: string;
  outputAmount: number;
  route: string;
  priceImpactPct: number;
  slippagePct: number;
  networkFeeSol: number;
};

export type TransferPreviewData = {
  type: "transferPreview";
  symbol: string;
  amount: number;
  from: string;
  to: string;
  networkFeeSol: number;
};

export type NftPreviewData = {
  type: "nftPreview";
  action: "mint" | "list" | "delist";
  collection: string;
  item: string;
  priceSol?: number;
  marketplace: string;
};

export type ActionPreviewData =
  | ({ kind: "swap" } & SwapPreviewData)
  | ({ kind: "transfer" } & TransferPreviewData)
  | ({ kind: "nft" } & NftPreviewData);

export type ActionState =
  | "proposed"
  | "awaiting-signature"
  | "submitted"
  | "confirmed"
  | "failed"
  | "rejected"
  | "expired";

export type ActionConfirmationData = {
  type: "actionConfirmation";
  action: string; // plain-language summary of what will happen
  preview: ActionPreviewData;
  signerWallet: string;
  state: ActionState;
  signature?: string;
  failureReason?: string;
};

export type AlertConditionData = {
  metric: "price-move" | "holder-concentration" | "liquidity-drop" | "large-transfer" | "wallet-activity";
  target: string;
  threshold: string;
  cooldownMinutes: number;
};

export type AlertCreatedData = {
  type: "alertCreated";
  alertId: string;
  condition: AlertConditionData;
  channel: "telegram";
};

export type MessagePart =
  | { type: "text"; text: string }
  | { type: "markdown"; text: string }
  | SourceTagPart
  | EntityPart
  | ToolCallPart
  | { type: "data"; data: TokenRiskData | WalletScanData | ActionConfirmationData | AlertCreatedData | ActionPreviewData }
  | { type: "suggestions"; items: string[] };

export type ChatMessage = {
  id: string;
  role: "user" | "agent";
  parts: MessagePart[];
  createdAt: string;
};

/* Matches the backend Alerts model exactly:
   { id, title, description, status: active|inactive, createdAt }. */
export type AlertStatus = "active" | "inactive";

export type Alert = {
  id: string;
  title: string;
  description: string;
  status: AlertStatus;
  createdAt: string;
};

export type TelegramStatus = {
  connected: boolean;
  handle?: string;
};

export type AppStatus = {
  sources: { label: string; live: boolean }[];
};

/* ---- streaming events, exactly what POST /api/query emits ---- */
export type StreamEvent =
  | Conversation // a newly created conversation row, streamed bare (no type field)
  | { type: "meta"; conversationId: string }
  | { type: "intent"; name: string; intent?: string }
  | { type: "token"; content: string }
  | { type: "error"; message: string };

export interface SentinelApi {
  listConversations(): Promise<Conversation[]>;
  listMessages(conversationId: string): Promise<ChatMessage[]>;
  deleteConversation(id: string): Promise<void>;
  renameConversation(id: string, title: string): Promise<void>;
  pinConversation(id: string, pinned: boolean): Promise<void>;
  streamQuery(
    conversationId: string | undefined, // undefined = backend creates the conversation
    userQuery: string,
    handlers: {
      onEvent: (event: StreamEvent) => void;
      onDone: () => void;
      onError: (message: string) => void;
    }
  ): () => void; // returns a cancel function
  pollPendingSign(
    conversationId: string
  ): Promise<{ pending: boolean; action?: string; unsignedTransaction?: string }>;
  submitSignedTransaction(conversationId: string, signedTransaction: string): Promise<{ signature?: string }>;
  submitDeclined(conversationId: string): Promise<void>;
  listAlerts(): Promise<Alert[]>;
  telegramStatus(): Promise<TelegramStatus>;
  telegramLinkToken(): Promise<string>; // deep-link token for the bot
  appStatus(): Promise<AppStatus>;
}
