import { ChatOpenAI } from "@langchain/openai"
import { bot } from "@repo/bot"
import { db } from "@repo/database/prisma"
import { Worker } from "bullmq"

const model = new ChatOpenAI({

    model : "meta/muse-ember-1.1",
    configuration : {

        baseURL : "https://api.commandcode.ai/provider/v1"

    }, 

})  

interface JobData {

    data : any 
    message : string 
    alertId : string 
    telegramChatId : string
    title : string 
    description : string

}


const notificationWorker = new Worker<JobData>("notifications" , async job => {

    const data = job.data
    
    const message = await model.invoke([

        { 
            "role" : "system",
            
            "content" : `
            
            You write user-facing notifications for Sentinel when a Solana alert fires.

            The alert has fired. Write a concise, clear notification explaining what triggered it, using only the supplied alert title, description, trigger message, and result data. Include relevant values and units exactly as provided. Do not invent prices, timestamps, transactions, causes, or other details.

            If the result does not provide enough detail to explain the trigger, say that the alert fired but its details are unavailable.

            Output only the notification text, in 1-3 short sentences. Use a calm, direct tone; no preamble or markdown.
            
            Alert Info: 
            Title : ${data.title}
            Description : ${data.description} 
            Additional Data : ${data.data }
            Message : ${data.message}
            
            `
    
        }
    ])

    const alert = await db.orm.public.Alerts.where((alert) => alert.id.eq(data.alertId)).update({ status : "inactive" })
    
    await bot.api.sendMessage( data.telegramChatId , message.content as string )

})