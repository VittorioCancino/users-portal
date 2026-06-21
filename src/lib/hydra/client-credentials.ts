import "server-only";

function getRequiredEnv(name: string): string {
  const value = process.env[name]?.trim();

  if (!value) {
    throw new Error(`Missing ${name} environment variable.`);
  }

  return value;
}

function normalizeIssuerUrl(value: string): string {
  return value.replace(/\/+$/, "") + "/";
}

type ClientCredentialsTokenResponse = {
  access_token?: unknown;
  token_type?: unknown;
};

export class HydraClientCredentialsError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = "HydraClientCredentialsError";
  }
}

async function readJsonObject(response: Response): Promise<Record<string, unknown> | null> {
  const payload = await response.json().catch(() => null);
  return payload && typeof payload === "object" && !Array.isArray(payload)
    ? (payload as Record<string, unknown>)
    : null;
}

function readHydraTokenError(
  payload: Record<string, unknown> | null,
  status: number,
): string {
  const message = payload?.error_description ?? payload?.error ?? payload?.message;
  return typeof message === "string" && message.trim()
    ? message
    : `Hydra token request failed with status ${status}.`;
}

export async function getUserPortalRegistrationAccessToken(): Promise<string> {
  const issuer = normalizeIssuerUrl(getRequiredEnv("USER_PORTAL_HYDRA_ISSUER"));
  const clientId = getRequiredEnv("USER_PORTAL_HYDRA_ID");
  const clientSecret = getRequiredEnv("USER_PORTAL_HYDRA_SECRET");
  const audience = getRequiredEnv("USER_PORTAL_HYDRA_AUDIENCE");
  const scope = getRequiredEnv("USER_PORTAL_REGISTRATION_M2M_SCOPE");
  const basicAuth = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");

  const response = await fetch(`${issuer}oauth2/token`, {
    body: new URLSearchParams({
      audience,
      grant_type: "client_credentials",
      scope,
    }).toString(),
    cache: "no-store",
    headers: {
      Accept: "application/json",
      Authorization: `Basic ${basicAuth}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    method: "POST",
  });

  const payload = await readJsonObject(response);

  if (!response.ok) {
    throw new HydraClientCredentialsError(
      response.status,
      readHydraTokenError(payload, response.status),
    );
  }

  const tokenResponse = payload as ClientCredentialsTokenResponse | null;
  const accessToken = tokenResponse?.access_token;
  const tokenType = tokenResponse?.token_type;

  if (typeof accessToken !== "string" || !accessToken.trim()) {
    throw new HydraClientCredentialsError(
      response.status,
      "Hydra token response did not include an access token.",
    );
  }

  if (typeof tokenType === "string" && tokenType.toLowerCase() !== "bearer") {
    throw new HydraClientCredentialsError(
      response.status,
      `Hydra token response returned unsupported token type ${tokenType}.`,
    );
  }

  return accessToken;
}
