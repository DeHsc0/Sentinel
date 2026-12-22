import { Bot } from "grammy";
import { getRedis } from "@repo/config/index"
import { db } from "@repo/database/prisma"

let botInstance: Bot | undefined;

export function getBot (): Bot {

    return ( botInstance ??= new Bot(process.env.BOT_TOKEN!) )

}

export function registerBotCommands (): void {

    const bot = getBot()

    bot.command("start" , async (ctx) => {

        const payload = ctx.match

        if (!payload){

            await ctx.reply("Invalid Input")

        }

        const redis = await getRedis()

        const isValid = await redis.get(payload)

        if (!isValid) return await ctx.reply("Invalid Hash Please try Again")

        await db.orm.public.User.where((user) => user.id.eq(isValid) ).update({ telegram : true , telegramChatId : ctx.chat.id.toString() })

        await ctx.reply("Successfully Connected Telegram")

    })

    bot.command("test" , async (ctx) => {

        await ctx.reply("123")

    })

}

export async function startBot (): Promise<void> {

    if (!process.env.BOT_TOKEN) {

        console.warn("[bot] BOT_TOKEN is not set. Telegram bot will not start.")

        return

    }

    registerBotCommands()

    await getBot().start()

}
