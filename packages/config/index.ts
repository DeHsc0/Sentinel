import { createClient } from "redis"

async function getRedis () {

    const redis = await createClient({ url : process.env.REDIS_URL}).connect()

    return redis 

}

export { getRedis }