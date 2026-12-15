import { NextRequest, NextResponse } from "next/server";
import { getUser } from "../../../../lib/auth";
import { getPendingSignatureRequest } from "../../../../lib/solanaTools";

export async function GET( req : NextRequest ) {

    const userId = await getUser(req);

    if (!userId) {

        return NextResponse.json({ message: "Unauthorized", success: false }, { status: 401 });

    }

    const conversationId = req.nextUrl.searchParams.get("conversationId");

    if (!conversationId) {

        return NextResponse.json({ message: "conversationId is required", success: false }, { status: 400 });

    }

    try {

        const pending = await getPendingSignatureRequest(userId, conversationId);

        if (!pending) {

            return NextResponse.json({ pending : false });

        }

        return NextResponse.json({ pending : true , action : pending.action , unsignedTransaction : pending.unsignedTransaction });

    } catch (e) {

        console.error("Unable to read pending signature request", e);

        return NextResponse.json({ message: "Unable to read pending signature request", success: false }, { status: 500 });

    }

}
