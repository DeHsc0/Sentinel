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
            // PATH must be passed explicitly: the spawned MCP server re-checks
            // `command -v deno` on every code execution, and without PATH in the
            // spawn env the check fails even when deno is installed in the image.
            "PATH": process.env.PATH ?? "",
            "COINGECKO_PRO_API_KEY": process.env.COINGECKO_PRO_API_KEY!,
            "COINGECKO_ENVIRONMENT": "pro"
            }
        }
    },
});

/* One shared client per process. getRedis() is called on every request and on
   every sign-bridge poll — creating a new connection per call leaks clients
   until the Redis server hits maxclients ("ERR max number of clients reached"). */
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
            redisConnectPromise = null; // allow the next caller to retry connecting
            throw err;
        });
    }

    return redisConnectPromise;

}

export { getRedis , mcp }