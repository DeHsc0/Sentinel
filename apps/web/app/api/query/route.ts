import { NextRequest, NextResponse } from "next/server";
import { getAgent , getModel } from "../../../ai/agent"
import { querySchema } from "../../../types/zod"
import { getUser } from "../../../lib/auth";
import { db } from "@repo/database/prisma";
import { getRedis } from "@repo/config";

export async function POST( req : NextRequest ) {

    const userId = await getUser(req);

    if (!userId) {

        return NextResponse.json({ message: "Unauthorized", success: false }, { status: 401 });
    
    }

    const body = await req.json()

    const validData = querySchema.safeParse(body)

    if ( !validData.success ) return NextResponse.json({

        message : "Invalid Inputs",
        success : false

    }, { status: 400 })

    let conversationId : string = validData.data.conversationId as string

    // if( validData.data.conversationId === undefined ) {

    //     const model = getModel()

    //     const title = await  model.invoke([

    //         { role : "system" , content : `
    
    //             Your task is to generate a short, meaningful title based on the user's query.

    //             Output Rules

    //             Generate a concise title of 3-8 words.

    //             Focus on the user's primary intent, not their exact wording.

    //             Use relevant crypto and Solana terminology when appropriate.

    //             Include token names or tickers when relevant.

    //             If the intent is unclear, infer the most likely goal.

    //             For greetings or casual conversations, use a generic title.

    //             Return ONLY the title. No explanations or quotation marks.

    //             Examples

    //             User: "Is this token safe to buy?"
    //             Title: Token Risk Assessment

    //             User: "Analyze BONK holders and whale activity."
    //             Title: BONK Holder Analysis

    //             User: "Investigate this wallet's trading history."
    //             Title: Wallet Activity Investigation

    //             User: "Compare these tokenized stocks."
    //             Title: Tokenized Stocks Comparison

    //             User: "Hello"
    //             Title: Friendly Greeting

    //             User: "How can you help me?"
    
    //         ` },
    //         { role : "human" , content : validData.data.userQuery }


    //     ])

    //     const newConvo = await db.orm.public.Conversation.create({

    //         userid : userId, 
    //         title : title.content as string,

    //     })

    //     conversationId = newConvo.id 

    // } else {

    //     const id = validData.data.conversationId

    //     const redis = await getRedis()

    //     const ownsConvo = await redis.get(`${userId}__${validData.data.conversationId}`)

    //     if (!ownsConvo) {
            
    //         const conversation = await db.orm.public.Conversation
    //         .where((convo) => convo.id.eq(id))
    //         .where((convo) => convo.userid.eq(userId))
    //         .first()
    
    //         if(!conversation) return NextResponse.json({
    
    //             message : "Conversation dosent exist",
    //             success : false
    
    //         })
    
    //         await redis.set(`${userId}__${conversation.id}` , 1)
    //         await redis.expire(`${userId}__${conversation.id}` , 60 * 60 * 2)

    //     }

    //     conversationId = validData.data.conversationId
        
    // }

    const agent = await getAgent()

    const stream = new ReadableStream({

        async start(controller) {

            const encoder = new TextEncoder()

            try {
        
                for await (const [token, metadata] of await agent.stream({
                    
                    messages: [
                    {
                        role: "user",
                        content: validData.data.userQuery,
                    }]
                },
                {
                    streamMode: "messages",
                    
                    configurable: {

                        thread_id: conversationId,
                    
                    },

                    context : {

                        userId,
                        conversationId

                    }

                })) {

                    const content = token.content;

                    if (typeof content === "string" && content.length > 0) {
                        
                        controller.enqueue(encoder.encode(content))   
                    
                    }
                }

                controller.close();

            } catch (error) {
                controller.error(error);
            }
            
        }


    })

    return new Response(stream, {
        status: 200,
        headers: {
            "Content-Type": "text/plain; charset=utf-8",
            "Transfer-Encoding": "chunked",
            "Cache-Control": "no-cache, no-transform",
        },
    });

}