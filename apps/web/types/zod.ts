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

const signSubmitSchema = z.object({

    conversationId : z.string(),
    signedTransaction : z.string().optional(),
    declined : z.boolean().optional()

})

export { authSchema  , querySchema , nonceSchema , signSubmitSchema}