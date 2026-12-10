import { NextRequest, NextResponse } from "next/server";
import { getAgent } from "../../../ai/agent"
import { querySchema } from "../../../types/zod"
import { getUser } from "../../../lib/auth";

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
                    thread_id: validData.data.conversationId,
                    },
                })) {

                    const content = token.content;

                    if (typeof content === "string" && content.length > 0) {
                        controller.enqueue(encoder.encode(content));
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