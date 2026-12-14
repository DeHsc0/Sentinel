import { tool } from "langchain"
import z from "zod"
import { type ToolRuntime } from "@langchain/core/tools";
import type { contextSchema } from "./agent"
import { db } from "@repo/database/prisma";
import { monitorQueue } from "@repo/queue"

const createAlert = tool(

    async ( { checkCode , title , description} , runtime : ToolRuntime< unknown ,  typeof contextSchema > ) => {
        
        const { userId , conversationId } =  runtime.context

        try {

            const user = await db.orm.public.User.where((user) => user.id.eq(userId)).first()
    
            if (!user) return "User Dosent Exist"

            if(!user.telegram) return "User didnt connect telegram"
    
            const alert = await db.orm.public.Alerts.create({
    
                userId,
                conversationId,
                title,
                description,
                status : "active"
    
            })
    
            if ( !alert ) return "Unable to Create an Alert Try again later" 
    
            try{

                await monitorQueue.upsertJobScheduler(
    
                `monitor:${alert.id}`,
                { every : 30000 , limit : 2880 * 3 },  
                { name : "monitor" , data : {
    
                    title,
                    description,
                    alertId : alert.id,
                    checkCode,
                    telegramChatId : user.telegramChatId
    
                }})

            }catch(e){

                await db.orm.public.Alerts
                    .where((alert) => alert.id.eq(alert.id!))
                    .update({ status: "inactive" });

                return "Unable to Create an Alert Try again later"

            }

        } catch (e) {

            return "Unable to Create an Alert Try again later"

        }


        return "Alert Created"

    }, 

    {

        name : "createAlert",
        description : `Create a persistent on-chain / market alert for the user. Use this whenever the user wants to be notified about any future event.`,
        
        schema :  z.object({
            description: z.string(),
            checkCode : z.string().describe(`
                
                A self-contained async TypeScript function that uses the CoinGecko client.
                Must return exactly: { fired: boolean, message: string, data?: any }

                Available: client (CoinGecko SDK), console, Math, Date, JSON.
                Network is always 'solana'.
                Do not import anything. Keep it under 40 lines.`),

            title : z.string()
        
        }),
        
    }

)

export { createAlert } 