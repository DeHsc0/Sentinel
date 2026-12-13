import { mcp } from "@repo/config"
import { createAgent} from "langchain"
import { ChatOpenAI } from "@langchain/openai"
import { getCheckpointer } from "./memory";
import { createAlert } from "./tools";

function getModel() {

    const model = new ChatOpenAI({

        model : "gpt-6-luna",
        configuration : {

            baseURL : "https://api.commandcode.ai/provider/v1"

        }, 

    })  

    return model 
    
}

async function getAgent () {

    const tools = await mcp.listTools()

    tools.push(createAlert)

    console.log(`Tools array : ${tools.length}`)

    const model = getModel()

    const agent = createAgent({
        
        model, 
        tools, 
        systemPrompt : "So you are an helpful agent which has access to MCP tools and just use appropriate tools to full fill user's request and you will only deal with solana and not in anything currency.", 
        checkpointer : await getCheckpointer() 

    })

    return agent 

}

export { getAgent , getModel }