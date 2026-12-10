import { NextRequest } from "next/server";
import jwt from "jsonwebtoken";

export async function getUser(req: NextRequest): Promise<string | null> {
    const cookie = req.cookies.get("cookie")?.value;
    if (!cookie) return null;

    const secret = process.env.JWT_SECRET;
    if (!secret) throw new Error("JWT_SECRET is not configured");

    try {
        const payload = jwt.verify(cookie, secret, {
            algorithms: ["HS256"],
        });

        if (typeof payload === "string" || typeof payload.id !== "string") {
            return null;
        }

        return payload.id;
    } catch (error) {
        if (error instanceof jwt.JsonWebTokenError) return null;
        throw error;
    }
}