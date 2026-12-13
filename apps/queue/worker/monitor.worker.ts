import { Worker } from "bullmq"
import { mcp } from "@repo/config"
import { notificationQueue , monitorQueue } from "../index"
import { ChatOpenAI } from "@langchain/openai"

const connection =  {
  
    host: 'localhost',  
    port: 6379,

}

interface JobData {

    title : string 
    checkCode : string 
    description : string,
    userId : string,
    conversationId : string,
    alertId : string,
    telegramChatId : string

}

const model = new ChatOpenAI({

    model : "meta/muse-ember-1.1",
    configuration : {

        baseURL : "https://api.commandcode.ai/provider/v1"

    }, 

})  

const monitorWorker = new Worker<JobData>("onchain-monitor" , async job => {

    const data = job.data

    const tools = await mcp.listTools()

    const execTool = tools.find(
        (tool) => tool.name === "coingecko_execute"
    );

    if (!execTool) return
    
    const output : { fired : boolean , message : string , data : any } = await execTool.invoke({ code : data.checkCode ,  intent : "Async"})

    if ( output.fired ) {
        
        await notificationQueue.add( `notify-user:${data.alertId}` , { data : output.data , message :  output.message , telegramChatId : data.telegramChatId , title : data.title , description : data.description , alertId : data.alertId})
        
        monitorQueue.removeJobScheduler(`monitor:${data.alertId}`)

    }

})