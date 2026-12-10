import z from "zod";

const authSchema = z.object({

    address : z.string(), 
    username : z.string(), 

})

const querySchema = z.object({

    userQuery : z.string(),
    conversationId : z.string()

})

export { authSchema  , querySchema}