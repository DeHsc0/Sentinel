import { NextRequest, NextResponse } from "next/server";
import { db } from "@repo/database/prisma";
import { getUser } from "../../../../lib/auth";

export async function GET( request : NextRequest , { params } : { params : Promise<{ id : string }> } ) {

    try {

        const userId = await getUser(request);

        if (!userId) {
            return NextResponse.json({ message : "Unauthorized" , success : false }, { status : 401 });
        }

        const { id } = await params;

        if (!id) {
            return NextResponse.json({ message : "Conversation id is required" , success : false }, { status : 400 });
        }

        const conversation = await db.orm.public.Conversation
            .where((conversation) => conversation.id.eq(id))
            .where((convo) => convo.userid.eq(userId))
            .first();

        if (!conversation) {
            return NextResponse.json({ message : "Conversation dosent exists" , success : false }, { status : 404 });
        }

        const chats = await db.orm.public.Chats
            .where((chat) => chat.conversationId.eq(id))
            .select("id", "userQuery", "agentResponse", "createdAt")
            .orderBy((chat) => chat.createdAt.asc())
            .all();

        return NextResponse.json(chats);

    } catch (e) {

        console.error("Unable to retrieve chats", e);

        return NextResponse.json({ message : "Unable to retrieve chats" , success : false }, { status : 500 });

    }

}
