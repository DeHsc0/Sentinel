import { Worker } from "bullmq"

const connection =  {
  
    host: 'localhost',  
    port: 6379,

}

const monitorWorker = new Worker("onchain-monitor" , async job => {

    const data = job.data

    console.log("\n\n JOB Data :" , data , "\n\n" )

})