import { tool } from "langchain"
import z from "zod"
import { mcp } from "@repo/config"

const createAlert = tool(

    async ( { checkCode , title , description} ) => {

        

        return "Alert Created"

    }, 

    {

        name : "createAlert",
        description : `Create a persistent on-chain / market alert for the user. Use this whenever the user wants to be notified about any future event.`,
        
        schema :  z.object({
            description: z.string(),
            checkCode : z.string().describe(`
                
                A self-contained async TypeScript function that uses the CoinGecko client.
                Must return exactly: { fired: boolean, message: string, data?: any }

                Available: client (CoinGecko SDK), console, Math, Date, JSON.
                Network is always 'solana'.
                Do not import anything. Keep it under 40 lines.`),

            title : z.string()
        
        }),
        
    }

)

export { createAlert } 