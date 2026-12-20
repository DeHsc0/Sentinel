# Sentinel

Sentinel is a non-custodial AI co-pilot for the Solana ecosystem. It brings token research, wallet analysis, on-chain actions, and ongoing monitoring into a conversational web app.

The agent combines market information from CoinGecko with Solana tools, and distinguishes between market data and on-chain observations. It can help users investigate tokens and wallets, work with swaps and other Solana actions, and create alerts for events such as price changes, liquidity shifts, holder concentration, or wallet activity. Alerts are evaluated in the background and can be delivered through Telegram.

Sentinel does not hold users' private keys. When an action requires a transaction signature, the user reviews and approves it with their connected wallet.

## What Sentinel does

- **Research tokens and markets** using CoinGecko data, including prices, volume, liquidity, holders, and token trends.
- **Inspect wallets and on-chain data** with Solana tools, including checks such as token balances and mint or freeze authorities.
- **Prepare Solana actions** such as swaps, limit orders, NFT operations, domain management, and Blinks. The user signs transactions with their own wallet.
- **Monitor custom conditions** and send Telegram notifications when an alert fires.
- **Keep chat history** in conversations associated with the connected user.
- **Remember long-term context** through Mem0, which provides persistent memory for the AI agents.

## Project structure

This is a Bun workspaces monorepo orchestrated with Turborepo.

| Path | Purpose |
| --- | --- |
| `apps/web` | Next.js web app, wallet sign-in, chat interface, AI agent, and API routes |
| `apps/bot` | Telegram bot used to connect a user's Telegram account and deliver notifications |
| `apps/queue` | BullMQ queues and workers for alert monitoring, notifications, and chat storage |
| `packages/database` | PostgreSQL data access and schema for users, conversations, chats, and alerts |
| `packages/config` | Shared CoinGecko MCP and Redis clients |
| `packages/ui` | Shared UI package |
| `packages/eslint-config` | Shared ESLint configurations |
| `packages/typescript-config` | Shared TypeScript configurations |

## Technology

- Next.js, React, and TypeScript
- Bun workspaces and Turborepo
- LangChain and LangGraph for the AI agent and conversation checkpoints
- Mem0 for agent long-term memory
- CoinGecko MCP and Solana Agent Kit for data and Solana tools
- PostgreSQL with pgvector and Redis
- BullMQ for background jobs
- Telegram via grammY

## Getting started

### Prerequisites

- Node.js 24 or newer
- Bun 1.3.13
- A PostgreSQL database and a Redis instance
- API credentials for the services you want to use (see [Configuration](#configuration))

Install dependencies from the repository root:

```bash
bun install
```

Create a `.env.local` file in the repository root and configure the required services. Then start the workspace development tasks:

```bash
bun dev
```

The web app is served at [http://localhost:3000](http://localhost:3000).

## Configuration

Set server-side variables in the root `.env.local` file:

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string used by the database package |
| `REDIS_URL` | Redis connection string used for agent memory, queues, and short-lived state |
| `JWT_SECRET` | Secret used to sign authentication tokens |
| `OPENAI_API_KEY` | API key used by the configured chat model provider |
| `COINGECKO_PRO_API_KEY` | CoinGecko API key used by the MCP integration |
| `BOT_TOKEN` | Telegram bot token; needed for Telegram account linking and alert delivery |

Optional variables:

| Variable | Purpose |
| --- | --- |
| `COINGECKO_ENVIRONMENT` | CoinGecko environment; defaults to `pro` |
| `NEXT_PUBLIC_RPC_URL` | Solana RPC endpoint; defaults to Solana mainnet-beta's public endpoint |
| `LANGSMITH_API_KEY`, `LANGSMITH_ENDPOINT`, `LANGSMITH_TRACING`, `LANGSMITH_AGENT_ID`, `LANGSMITH_AGENT_ENVIRONMENT` | Optional LangSmith tracing configuration |
| `NEXT_PUBLIC_SENTINEL_API_MODE` | Set to `mock` to use the web app's mock API mode; otherwise the app uses its real API |

Keep secrets out of source control. The Telegram bot is optional for general chat, but Telegram alerts require a configured bot token and a linked Telegram account.

## Common commands

Run these from the repository root:

```bash
bun dev            # Start development tasks across the workspaces
bun run build      # Build all apps and packages
bun run start      # Build, then start workspace services
bun run lint       # Run workspace lint tasks
bun run check-types # Run workspace type checks
```

To run a task for one workspace, use Turborepo filters, for example:

```bash
bun exec turbo run dev --filter=web
bun exec turbo run build --filter=web
```

## Docker

The Compose configuration runs the published `harshalso9/sentinel:latest` image, reads configuration from `.env.local`, and maps the web app to `http://localhost:3010` on the host:

```bash
docker compose up -d
```

## Important note

Sentinel provides research and transaction tooling, not financial advice. Market data can be incomplete or delayed, and on-chain transactions may be irreversible. Verify information and review each transaction in your wallet before signing.
