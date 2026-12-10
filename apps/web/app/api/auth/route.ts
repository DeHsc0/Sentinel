import { NextRequest, NextResponse } from "next/server";
import { authSchema } from "../../../types/zod"
import jwt from "jsonwebtoken"
import { db } from  "@repo/database/prisma"

export async function POST(req: NextRequest) {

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