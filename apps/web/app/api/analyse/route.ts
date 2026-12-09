import { NextRequest } from "next/server";
import { getAgent } from "../../../ai/agent"

export async function GET( req : NextRequest ) {

    const agent = await getAgent()

    const res = await agent.invoke({

        messages: [{ role: "human", content: "get me the top 3 holders wallet address of USDC" }]
    
    })

    console.log(res.messages)

    return new Response( JSON.stringify({

        data : res.messages

    }) , { status : 200}) 

}