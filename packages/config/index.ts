import { MCPAdapter } from "@langchain/mcp-adapters";
import { createClient , type RedisClientType } from "redis"

const mcp = new MCPAdapter({
    mcpServers: {
        "coingecko": {
            "command": "node",
            "args": [
            "node_modules/@coingecko/coingecko-mcp/index.js"
            ],
            "env": {
            "PATH": process.env.PATH ?? "",
            "COINGECKO_PRO_API_KEY": process.env.COINGECKO_PRO_API_KEY!,
            "COINGECKO_ENVIRONMENT": process.env.COINGECKO_ENVIRONMENT ?? "pro"
            }
        }
    },
});

let redisClient: RedisClientType | null = null;
let redisConnectPromise: Promise<RedisClientType> | null = null;

async function getRedis (): Promise<RedisClientType> {

    if (redisClient) return redisClient;

    if (!redisConnectPromise) {
        const client = createClient({ url: process.env.REDIS_URL });
        client.on("error", (err) => {
            console.error("Redis client error", err);
        });
        redisConnectPromise = client.connect().then(() => {
            redisClient = client as RedisClientType;
            return redisClient;
        }).catch((err) => {
            redisConnectPromise = null;
            throw err;
        });
    }

    return redisConnectPromise;

}

export { getRedis , mcp }