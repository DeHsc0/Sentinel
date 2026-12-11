
import { NextRequest, NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { getRedis } from "../../../../lib/config"
import { nonceSchema } from "../../../../types/zod"

export async function POST ( req : NextRequest) {

    const body = await req.json()

    const validData = nonceSchema.safeParse(body)

    if ( !validData.success ) return NextResponse.json({

        message : "Invalid Input", 
        success : false

    })

    const nonce = randomBytes(16).toString("hex"); 
        
    const redis = await getRedis()

    await redis.hSet(nonce , {

        address : validData.data.address,
        createdAt : Date.now()

    })

    await redis.expire(nonce , 600 )

    return NextResponse.json({ nonce });
}