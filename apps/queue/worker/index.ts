import { Worker } from "bullmq"
import { mcp } from "@repo/config"
import { notificationQueue , monitorQueue , connection } from "../index.js"
import { ChatOpenAI } from "@langchain/openai"
import { getBot } from "@repo/bot"
import { db } from "@repo/database/prisma"

interface monitorJobData {

    title : string 
    checkCode : string 
    description : string,
    alertId : string,
    telegramChatId : string

}

interface notificationJobData {

    data : any 
    message : string 
    alertId : string 
    telegramChatId : string
    title : string 
    description : string

}

interface storeChatData {

    conversationId : string
    userQuery : string
    agentResponse : string

}


const model = new ChatOpenAI({

    model : "meta/muse-ember-1.1",
    configuration : {

        baseURL : "https://api.commandcode.ai/provider/v1"

    }, 

})  

const monitorWorker = new Worker<monitorJobData>("onchain-monitor" , async job => {

    const data = job.data

    const tools = await mcp.listTools()

    const execTool = tools.find(    
        (tool) => tool.name === "coingecko_execute"
    );

    if (!execTool) return
    
    const rawOutput : string = await execTool.invoke({ code : data.checkCode ,  intent : "Async"})

    console.log("\n\n\n\n Before Output Variable :" , rawOutput , "\n\n\n\n" )

    const output :  { fired : boolean , message : string , data : any } = JSON.parse(rawOutput)

    console.log("\n\n\n\nAfter Output Variable :" , output , "\n\n\n\n")

    if ( output.fired ) {

        /* BullMQ rejects custom job ids containing ":" ("Custom Id cannot
           contain :"), which silently killed every notification enqueue.
           Use dashes, log failures, and clean up finished jobs. */
        try {

            await notificationQueue.add( `notify-user-${data.alertId}` , { data : output.data , message :  output.message , telegramChatId : data.telegramChatId , title : data.title , description : data.description , alertId : data.alertId} , { jobId : `notify-user-${data.alertId}` , removeOnComplete : true , removeOnFail : true })

            await monitorQueue.removeJobScheduler(`monitor:${data.alertId}`)

        } catch (e) {

            console.error("\n Unable to enqueue notification job :" , e , "\n")

            throw e

        }

    }

} , { connection })

const storeChatWorker = new Worker<storeChatData>("store-chat" , async job => {

    const data = job.data

    const chat = await db.orm.public.Chats.create({

        conversationId : data.conversationId,
        agentResponse : data.agentResponse,
        userQuery : data.userQuery

    })
    

} , { connection })

const notificationWorker = new Worker<notificationJobData>("notifications" , async job => {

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

    const bot = getBot()

    await bot.api.sendMessage( data.telegramChatId , message.content as string )
    
    const alert = await db.orm.public.Alerts.where((alert) => alert.id.eq(data.alertId)).update({ status : "inactive" })
    

}, { connection })