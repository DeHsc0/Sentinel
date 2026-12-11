import { RedisSaver } from "@langchain/langgraph-checkpoint-redis"

export async function getCheckpointer () {
    
    const checkpointer = await RedisSaver.fromUrl(
    
        process.env.REDIS_URL!, 
        {
            defaultTTL: 60, 
            refreshOnRead: true
        }
    )

    return checkpointer

}