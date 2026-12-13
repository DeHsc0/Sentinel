import z from "zod";

const authSchema = z.object({

    address : z.string(), 
    username : z.string(), 
    nonce : z.string(),
    signature : z.string(),
    message : z.string()

})

const querySchema = z.object({

    userQuery : z.string(),
    conversationId : z.string().optional()

})

const nonceSchema = z.object({

    address : z.string().max(44).min(32)

})

export { authSchema  , querySchema , nonceSchema}