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
            "COINGECKO_PRO_API_KEY": process.env.COINGECKO_PRO_API_KEY!,
            "COINGECKO_ENVIRONMENT": "pro"
            }
        }
    },
});

async function getRedis (): Promise<RedisClientType> {

    const redis = await createClient({ url : process.env.REDIS_URL}).connect()

    return redis

}

export { getRedis , mcp }