import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import { getServerHydraIdToken } from "@/lib/auth/hydra-token";
import { getHydraLogoutUrl } from "@/lib/hydra/logout";

function isAuthCookie(name: string): boolean {
  return (
    name.startsWith("authjs.") ||
    name.startsWith("__Secure-authjs.") ||
    name.startsWith("next-auth.") ||
    name.startsWith("__Secure-next-auth.")
  );
}

function clearAuthCookies(request: NextRequest, response: NextResponse): void {
  for (const cookie of request.cookies.getAll()) {
    if (isAuthCookie(cookie.name)) {
      response.cookies.delete(cookie.name);
    }
  }
}

async function logout(request: NextRequest): Promise<NextResponse> {
  const queryIdTokenHint = request.nextUrl.searchParams.get("id_token_hint");
  const idTokenHint = queryIdTokenHint ?? (await getServerHydraIdToken());
  const response = NextResponse.redirect(getHydraLogoutUrl({
    idTokenHint: idTokenHint ?? undefined,
  }));

  clearAuthCookies(request, response);

  return response;
}

export const GET = logout;
export const POST = logout;
