import z from "zod";

const authSchema = z.object({

    address : z.string(), 
    username : z.string(), 
    

})

export { authSchema }