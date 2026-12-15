import { db } from "@repo/database/prisma"
import { NextRequest , NextResponse} from "next/server"
import { getUser } from "../../../../lib/auth";

export async function GET (req : NextRequest) {

    const userId = await getUser(req)
       
    if (!userId) {
        return NextResponse.json({ message: "Unauthorized", success: false }, { status: 401 });
    }


    const user = await db.orm.public.User.where((user) => user.id.eq(userId)).select( "telegram" ).first()

    if (user?.telegram) {

        return NextResponse.json({

            data : {

                connected : true,
                success : true

            }

        })

    } else {

        return NextResponse.json({

            data : {

                connected : false,
                success : false

            }

        })

    }
        

}