import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";

const secret = new TextEncoder().encode(process.env.AUTH_SECRET);
const PUBLIC = ["/login", "/signup"];

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const token = req.cookies.get("session")?.value;

  let valid = false;
  if (token) {
    try {
      await jwtVerify(token, secret);
      valid = true;
    } catch {
      valid = false;
    }
  }

  const isPublic = PUBLIC.includes(pathname);
  if (!valid && !isPublic) return NextResponse.redirect(new URL("/login", req.url));
  if (valid && isPublic) return NextResponse.redirect(new URL("/", req.url));
  return NextResponse.next();
}

// Run on everything except API routes and static assets.
export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
