import { Bot } from "grammy";
import { getRedis } from "@repo/config/index"
import { db } from "@repo/database/prisma"

let screaming = false;

const bot = new Bot(process.env.BOT_TOKEN!);

bot.command("start" , async (ctx) => {

    const payload = ctx.match

    const redis = await getRedis()

    const isValid = await redis.get(payload)

    if (!isValid) return await ctx.reply("Invalid Hash Please try Again")

    const res = await db.orm.public.User.where((user) => user.id.eq(isValid) ).update({ telegram : true , telegramChatId : ctx.chat.id.toString() })
    
    await ctx.reply("Successfully Connected Telegram")

})

await bot.start()

export { bot }