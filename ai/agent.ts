import { MCPAdapter } from "@langchain/mcp-adapters";
import { createAgent} from "langchain"
import { ChatOpenAI } from "@langchain/openai"

async function getAgent () {

    const mcp = new MCPAdapter({
        "mcpServers": {
            "coingecko": {
                "command": "npx",
                "args": [
                    "-y",
                    "@coingecko/coingecko-mcp"
                ],
                "env": {
                    "COINGECKO_PRO_API_KEY": process.env.COINGECKO_PRO_API_KEY!,
                    "COINGECKO_ENVIRONMENT": "pro"
                }
            }
        }
    });

    const tools = await mcp.listTools()

    console.log(`Tools array : ${tools.length}`)

    const model = new ChatOpenAI({

        model : "gpt-6-luna",
        configuration : {

            baseURL : "https://api.commandcode.ai/provider/v1"

        }

    })

    const agent = createAgent({
        
        model, 
        tools, 
        systemPrompt : "So you are an helpful agent which has access to MCP tools and just use appropriate tools to full fill user's request and you will only deal with solana and not in anything currency."

    })

    return agent 

}

export { getAgent }
