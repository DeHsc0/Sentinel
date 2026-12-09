import { NextRequest, NextResponse } from "next/server";
import jwt from "jsonwebtoken";

const TOKEN_COOKIE = "sentinel_token";

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  const token = req.cookies.get(TOKEN_COOKIE)?.value;
  let valid = false;
  if (token) {
    try {
      const payload = jwt.verify(token, process.env.JWT_SECRET ?? "", {
        algorithms: ["HS256"],
      });
      valid = typeof (payload as { sub?: unknown }).sub === "string";
    } catch {
      valid = false;
    }
  }

  if (pathname === "/login") {
    if (valid) {
      return NextResponse.redirect(new URL("/", req.url));
    }
    return NextResponse.next();
  }

  if (!valid) {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  return NextResponse.next();
}


export const config = {
  runtime: "nodejs",
  matcher: ["/((?!api/auth|_next/static|_next/image|favicon.ico).*)"],
};
