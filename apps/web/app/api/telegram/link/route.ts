import { NextRequest, NextResponse } from "next/server";
import { getUser } from "../../../../lib/auth";
import crypto from "crypto"
import { getRedis } from "@repo/config/index";
import { db } from "@repo/database/prisma";

export async function GET ( req : NextRequest ) {
    
    const userId = await getUser(req)
   
    if (!userId) {
        return NextResponse.json({ message: "Unauthorized", success: false }, { status: 401 });
    }

    const redis = await getRedis()

    const token = crypto.randomBytes(12).toString("base64url");

    const hash = crypto.createHash("sha256").update(token).digest("hex")

    await redis.set(hash , userId )

    await redis.expire(userId , 60 * 5)

    return NextResponse.json({

        data : {

            hash

        },
        success : true
        
    })
    
}