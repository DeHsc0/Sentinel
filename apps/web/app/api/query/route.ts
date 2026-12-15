import { NextRequest, NextResponse } from "next/server";
import { getAgent , getModel } from "../../../ai/agent"
import { AIMessageChunk, ToolMessage } from "@langchain/core/messages"
import { querySchema } from "../../../types/zod"
import { getUser } from "../../../lib/auth";
import { db } from "@repo/database/prisma";
import { getRedis } from "@repo/config";
import { storeChatQueue } from "@repo/queue";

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

    const stream = new ReadableStream({

    async start(controller) {

        const encoder = new TextEncoder()

        const send = (event: Record<string, unknown>) => {

            controller.enqueue(encoder.encode(`data: ${JSON.stringify(event)}\n\n`))

        }

        if( validData.data.conversationId === undefined ) {

            const model = getModel()

            const title = await  model.invoke([

                { role : "system" , content : `
        
                    Your task is to generate a short, meaningful title based on the user's query.

                    Output Rules

                    Generate a concise title of 3-8 words.

                    Focus on the user's primary intent, not their exact wording.

                    Use relevant crypto and Solana terminology when appropriate.

                    Include token names or tickers when relevant.

                    If the intent is unclear, infer the most likely goal.

                    For greetings or casual conversations, use a generic title.

                    Return ONLY the title. No explanations or quotation marks.

                    Examples

                    User: "Is this token safe to buy?"
                    Title: Token Risk Assessment

                    User: "Analyze BONK holders and whale activity."
                    Title: BONK Holder Analysis

                    User: "Investigate this wallet's trading history."
                    Title: Wallet Activity Investigation

                    User: "Compare these tokenized stocks."
                    Title: Tokenized Stocks Comparison

                    User: "Hello"
                    Title: Friendly Greeting

                    User: "How can you help me?"
        
                ` },
                { role : "human" , content : validData.data.userQuery }


            ])

            const newConvo = await db.orm.public.Conversation.create({

                userid : userId, 
                title : title.content as string,

            })

            conversationId = newConvo.id 

            send(newConvo)

        } else {

            const id = validData.data.conversationId

            const redis = await getRedis()

            const ownsConvo = await redis.get(`${userId}__${validData.data.conversationId}`)

            if (!ownsConvo) {
                
                const conversation = await db.orm.public.Conversation
                .where((convo) => convo.id.eq(id))
                .where((convo) => convo.userid.eq(userId))
                .first()
        
                if(!conversation) {
                    send({ type: "error", message: "Conversation does not exist" })
                    controller.close()
                    return
                }
        
                await redis.set(`${userId}__${conversation.id}` , 1)
                await redis.expire(`${userId}__${conversation.id}` , 60 * 60 * 2)

            }

            conversationId = validData.data.conversationId
            
        }

        const agent = await getAgent(userId, conversationId)

            // Accumulates partial tool_call args across streamed chunks so we can
            // extract the `intent` argument once the full JSON has arrived.
            const toolCalls = new Map<number, { name: string, args: string, started: boolean, intentSent: boolean }>()

            // Full streamed answer, persisted to the chat history queue at the end.
            let agentResponse = ""

            try {

                // First event: the resolved conversation id (created here when omitted).
                send({ type: "meta", conversationId })

                for await (const [token] of await agent.stream({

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

                    // Tool result message -> not for the user, skip
                    if (token instanceof ToolMessage) continue

                    const toolCallChunks = token instanceof AIMessageChunk ? token.tool_call_chunks : undefined

                    // Model is calling tools -> surface the activity/intent
                    if (toolCallChunks?.length) {

                        for (const chunk of toolCallChunks) {

                            const idx = chunk.index ?? 0

                            const entry = toolCalls.get(idx) ?? { name: "", args: "", started: false, intentSent: false }

                            if (chunk.name && !entry.started) {

                                entry.started = true
                                entry.name = chunk.name
                                send({ type: "intent", name: chunk.name })

                            }

                            if (chunk.args) entry.args += chunk.args

                            toolCalls.set(idx, entry)

                            if (entry.name === "coingecko_execute" && !entry.intentSent) {

                                try {

                                    const parsed = JSON.parse(entry.args)

                                    if (parsed.intent) {

                                        entry.intentSent = true
                                        send({ type: "intent", name: entry.name, intent: parsed.intent })

                                    }

                                } catch {
                                    // args not complete yet, keep waiting
                                }

                            }

                        }

                        continue

                    }

                    // Final answer tokens
                    const content = token.content

                    if (typeof content === "string" && content.length > 0) {

                        agentResponse += content
                        send({ type: "token", content })

                    } else if (Array.isArray(content)) {

                        for (const part of content) {

                            if (part?.type === "text" && part.text) {
                                agentResponse += part.text
                                send({ type: "token", content: part.text })
                            }

                        }

                    }
                }

                // Persist the turn: enqueue for the store-chat worker (3 attempts,
                // exponential backoff are set as queue defaults).
                if (agentResponse.length > 0) {
                    try {
                        await storeChatQueue.add(
                            `store-chat:${conversationId}`,
                            {
                                conversationId,
                                userQuery: validData.data.userQuery,
                                agentResponse,
                            }
                        )
                    } catch (e) {
                        console.error("Unable to enqueue store-chat job", e)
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
            "Content-Type": "text/event-stream; charset=utf-8",
            "Cache-Control": "no-cache, no-transform",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        },
    });

}