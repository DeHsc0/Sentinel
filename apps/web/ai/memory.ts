import { RedisSaver } from "@langchain/langgraph-checkpoint-redis"
// import { Memory } from "mem0ai/oss";

export async function getCheckpointer () {
    
    const checkpointer = await RedisSaver.fromUrl(
    
        process.env.REDIS_URL!, 
        {
            defaultTTL: 2, 
            refreshOnRead: true
        }
    )

    return checkpointer

}

// export async function getMem0 () {

//     const mem0 = new Memory({

//         llm : {

//             provider : "openai",
//             config : {

//                 baseURL : "", 
//                 apiKey : process.env.OPENAI_API_KEY,
//                 model : ""

//             }

//         }

//     })

//     return mem0

// }