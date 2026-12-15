import { NextRequest, NextResponse } from "next/server";
import { authSchema } from "../../../types/zod"
import jwt from "jsonwebtoken"
import { db } from  "@repo/database/prisma"
import nacl from "tweetnacl"
import { getRedis } from "@repo/config/index";
import bs58 from "bs58"

export async function POST(req: NextRequest) {

    try{
        
        const body = await req.json(); 
    
        const validData = authSchema.safeParse(body) 
    
        if (!validData.success) return new Response(JSON.stringify({
    
            message : "Invalid schmea", 
            success : false
    
        }))

        const redis = await getRedis()

        /* hGetAll returns {} (truthy) for a missing key, so check the contents:
           an expired, reused, or never-issued nonce must fail here. */
        const nonceRecord = await redis.hGetAll(validData.data.nonce)

        if (!nonceRecord || Object.keys(nonceRecord).length === 0) return NextResponse.json({

            message : "Invalid or expired nonce. Please try again.",
            success : false

        }, { status : 401 })

        /* The challenge is bound to the address that requested it. */
        if (nonceRecord.address !== validData.data.address) return NextResponse.json({

            message : "Nonce was issued for a different wallet.",
            success : false

        }, { status : 401 })

        /* The signed message must embed the nonce, so the signature only
           counts as proof of ownership for THIS challenge, not any text. */
        if (!validData.data.message.includes(validData.data.nonce)) return NextResponse.json({

            message : "Signed message does not contain the login challenge.",
            success : false

        }, { status : 401 })

        const isValid = nacl.sign.detached.verify(

            new TextEncoder().encode(validData.data.message),
            bs58.decode(validData.data.signature),
            bs58.decode(validData.data.address)

        )

        if ( !isValid ) return NextResponse.json({

            message : "Invalid Signature",
            success : false

        })

        await redis.del(validData.data.nonce)

        /* Reuse the account for this wallet; a fresh row per login would
           orphan the user's conversations and alerts. */
        const existingUser = await db.orm.public.User.where((user) => user.walletAddress.eq(validData.data.address)).first()

        const user = existingUser ?? await db.orm.public.User.create({

            walletAddress : validData.data.address,
            username : validData.data.username

        })

        const token = jwt.sign({ id : user.id } , process.env.JWT_SECRET! )

        const response = NextResponse.json({ authenticated : true })
       
        response.cookies.set("cookie" , token , {
    
            httpOnly : true,
            secure : process.env.NODE_ENV == "production",
            sameSite : process.env.NODE_ENV == "production" ? "none" : "lax",
            maxAge : 30 * 24 * 60 * 60,
            path : "/"
    
        })
        
        return response

    } catch (e) {

        console.log("\n\n\nError :" , e , "\n\n\n")

        return new Response( JSON.stringify({

            message : e,
            success : false

        }) , { status : 401 })

    }
    

}