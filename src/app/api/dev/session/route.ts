/**
 * Dev-only "sign in as" endpoint used by the view-as bar.
 *   GET /api/dev/session?account=<account_id>   sign in as that customer
 *   GET /api/dev/session                        sign out
 */
import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE } from "@/server/session";

export function GET(req: NextRequest) {
  if (process.env.NODE_ENV === "production") return new NextResponse(null, { status: 404 });
  const account = req.nextUrl.searchParams.get("account");
  const res = NextResponse.redirect(new URL("/", req.url));
  if (account) res.cookies.set(SESSION_COOKIE, account, { path: "/", httpOnly: true, sameSite: "lax" });
  else res.cookies.delete(SESSION_COOKIE);
  return res;
}
