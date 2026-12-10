import { RedisSaver } from "@langchain/langgraph-checkpoint-redis"

export async function getCheckpointer () {
    
    const checkpointer = await RedisSaver.fromUrl(
    
        "redis://default:IwOdkvTfISH87OFuxVHCujomIIqepkPr@gold-wellcrafted-hyperspeedy-98501.db.redis.io:12634", 
        {
            defaultTTL: 60, 
            refreshOnRead: true
        }
    )

    return checkpointer

}