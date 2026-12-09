import { NextRequest, NextResponse } from "next/server";
import { authSchema } from "../../../types/zod"
import jwt from "jsonwebtoken"
import { db } from "@repo/database/src/prisma/db"

export async function POST ( req : NextRequest , res : NextResponse ) {

    try{
        
        const body = await req.json(); 
    
        const validData = await authSchema.safeParse(body) 
    
        if (!validData.success) return new Response(JSON.stringify({
    
            message : "Invalid schmea", 
            success : false
    
        }))
    
        const user = await db.orm.public.User.create({
    
            walletAddress : validData.data.address,
            username : validData.data.username
    
        })
    
        const token = jwt.sign({id : validData.data.address} , process.env.JWT_SECRET! )
       
        res.cookies.set("cookie" , token , {
    
            secure : process.env.NODE_ENV == "production",
            sameSite : process.env.NODE_ENV == "production" ? "none" : "lax",
            maxAge : 30 * 24 * 60 * 60
    
        })
        
        return Response.json(JSON.stringify({ authenticated: true }) , { status : 200 })


    } catch (e) {

        console.log("\n\n\nError :" , e , "\n\n\n")

        return new Response( JSON.stringify({

            message : e,
            success : false

        }) , { status : 401 })

    }
    

}