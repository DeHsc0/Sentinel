import { NextRequest, NextResponse } from "next/server";
import { db } from "@repo/database/prisma";
import { getUser } from "../../../lib/auth";

export async function GET( request: NextRequest ) {

    try {

        const authenticatedUserId = await getUser(request);
        
        if (!authenticatedUserId) {
            return NextResponse.json({ message: "Unauthorized", success: false }, { status: 401 });
        }

        const user = await db.orm.public.User.where((user) => user.id.eq(authenticatedUserId)).first()

        if (!user) return NextResponse.json({

            message : "User dosent exists",
            success : false

        }, { status: 404 })
    
        const conversations = await db.orm.public.Alerts
            .where((alert) => alert.userId.eq(user.id))
            .orderBy((alert) => alert.createdAt.desc())
            .all()
    
        return NextResponse.json(conversations)
    
    } catch (e) {

        console.error("Unable to retrieve alerts", e);
        return NextResponse.json({

            message : "Unable to Retrieve alerts",
            success : false

        }, { status: 500 })

    }


}
