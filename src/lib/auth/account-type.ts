export const USER_ACCOUNT_ACR = "user-account";
export const MAINTAINER_ACCOUNT_ACR = "maintainer-account";

export type PortalAccountType = "user" | "maintainer";

type ClaimRecord = Record<string, unknown>;

function readString(value: unknown): string | undefined {
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

export function resolvePortalAccountType(
  value: unknown,
): PortalAccountType | undefined {
  const normalized = readString(value)?.toLowerCase();

  if (normalized === MAINTAINER_ACCOUNT_ACR || normalized === "maintainer") {
    return "maintainer";
  }

  if (normalized === USER_ACCOUNT_ACR || normalized === "user") {
    return "user";
  }

  return undefined;
}

export function isMaintainerSubject(subject: unknown): boolean {
  return readString(subject)?.startsWith("maintainer:") ?? false;
}

export function getPortalAccountTypeFromClaims(
  claims: ClaimRecord | undefined,
): PortalAccountType | undefined {
  if (!claims) return undefined;

  return (
    resolvePortalAccountType(claims.acr) ??
    resolvePortalAccountType(claims.account_type) ??
    resolvePortalAccountType(claims.accountType) ??
    (isMaintainerSubject(claims.sub ?? claims.subject) ? "maintainer" : undefined)
  );
}

export function decodeJwtClaims(token: string | undefined): ClaimRecord | undefined {
  if (!token) return undefined;

  const [, payload] = token.split(".");
  if (!payload) return undefined;

  try {
    const decoded = Buffer.from(payload, "base64url").toString("utf8");
    const claims: unknown = JSON.parse(decoded);

    return claims && typeof claims === "object" && !Array.isArray(claims)
      ? (claims as ClaimRecord)
      : undefined;
  } catch {
    return undefined;
  }
}

export function getPortalAccountTypeFromIdToken(
  idToken: string | undefined,
): PortalAccountType | undefined {
  return getPortalAccountTypeFromClaims(decodeJwtClaims(idToken));
}

export function getPortalAccountType(input: {
  accountType?: unknown;
  subject?: unknown;
}): PortalAccountType {
  return (
    resolvePortalAccountType(input.accountType) ??
    (isMaintainerSubject(input.subject) ? "maintainer" : "user")
  );
}
