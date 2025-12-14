import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import { jwtVerify } from "jose"

const SECRET_KEY = new TextEncoder().encode(process.env.JWT_SECRET || "your-secret-key-change-in-production")

export async function proxy(request: NextRequest) {
  const token = request.cookies.get("session")

  // Public paths that don't require authentication
  if (request.nextUrl.pathname === "/") {
    return NextResponse.next()
  }

  // Protected paths
  if (request.nextUrl.pathname.startsWith("/teacher") || request.nextUrl.pathname.startsWith("/student")) {
    if (!token) {
      return NextResponse.redirect(new URL("/", request.url))
    }

    try {
      const { payload } = await jwtVerify(token.value, SECRET_KEY)
      const user = payload.user as { role: string }

      // Check role-based access
      if (request.nextUrl.pathname.startsWith("/teacher") && user.role !== "teacher") {
        return NextResponse.redirect(new URL("/student", request.url))
      }

      if (request.nextUrl.pathname.startsWith("/student") && user.role !== "student") {
        return NextResponse.redirect(new URL("/teacher", request.url))
      }
    } catch {
      return NextResponse.redirect(new URL("/", request.url))
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
}
