import { NextRequest, NextResponse } from "next/server";
import { getUser } from "../../../../lib/auth";
import { clearPendingSignatureRequest, getRpcUrl } from "../../../../lib/solanaTools";
import { signSubmitSchema } from "../../../../types/zod";
import { Connection, Transaction, VersionedTransaction } from "@solana/web3.js";
import bs58 from "bs58";

export async function POST( req : NextRequest ) {

    const userId = await getUser(req);

    if (!userId) {

        return NextResponse.json({ message: "Unauthorized", success: false }, { status: 401 });

    }

    const body = await req.json()

    const validData = signSubmitSchema.safeParse(body)

    if ( !validData.success ) return NextResponse.json({

        message : "Invalid Inputs",
        success : false

    }, { status: 400 })

    const { conversationId , signedTransaction , declined } = validData.data

    try {

        await clearPendingSignatureRequest(userId, conversationId);

        if (declined || !signedTransaction) {

            return NextResponse.json({ declined : true });

        }

        const bytes = bs58.decode(signedTransaction);

        try {

            VersionedTransaction.deserialize(bytes);

        } catch {

            Transaction.from(bytes);

        }

        const connection = new Connection(getRpcUrl(), "confirmed");

        const signature = await connection.sendRawTransaction(bytes, {
            skipPreflight : false,
        });

        return NextResponse.json({ signature });

    } catch (e) {

        console.error("Unable to submit signed transaction", e);

        const message = e instanceof Error ? e.message : "Unable to submit signed transaction";

        return NextResponse.json({ message, success: false }, { status: 500 });

    }

}
