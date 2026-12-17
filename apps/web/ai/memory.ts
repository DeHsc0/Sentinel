import { RedisSaver } from "@langchain/langgraph-checkpoint-redis"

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