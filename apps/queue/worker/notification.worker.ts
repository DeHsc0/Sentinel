import { Worker } from "bullmq"

const notificationWorker = new Worker("notifications" , async job => {

    const data = job.data

    console.log("\n\n JOB Data :" , data , "\n\n" )

})