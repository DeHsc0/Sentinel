
export type Conversation = {
  id: string;
  title: string;
  createdAt: string;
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
  tool: string;
  status: "queued" | "running" | "done" | "failed";
  summary?: string;
  error?: string;
  input?: string;
  output?: string;
};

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
  holderShares: number[];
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
  action: string;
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

export type StreamEvent =
  | Conversation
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
    conversationId: string | undefined,
    userQuery: string,
    handlers: {
      onEvent: (event: StreamEvent) => void;
      onDone: () => void;
      onError: (message: string) => void;
    }
  ): () => void;
  pollPendingSign(
    conversationId: string
  ): Promise<{ pending: boolean; action?: string; unsignedTransaction?: string }>;
  submitSignedTransaction(conversationId: string, signedTransaction: string): Promise<{ signature?: string }>;
  submitDeclined(conversationId: string): Promise<void>;
  listAlerts(): Promise<Alert[]>;
  telegramStatus(): Promise<TelegramStatus>;
  telegramLinkToken(): Promise<string>;
  appStatus(): Promise<AppStatus>;
}
