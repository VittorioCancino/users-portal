import "server-only";

function getOptionalEnv(name: string): string | undefined {
  const value = process.env[name]?.trim();
  return value ? value : undefined;
}

function getRequiredEnv(name: string): string {
  const value = getOptionalEnv(name);

  if (!value) {
    throw new Error(`Missing ${name} environment variable.`);
  }

  return value;
}

function normalizeIssuerUrl(value: string): string {
  return value.replace(/\/+$/, "") + "/";
}

type HydraLogoutUrlInput = {
  idTokenHint?: string;
};

export function getHydraLogoutUrl(input: HydraLogoutUrlInput = {}): string {
  const issuer = normalizeIssuerUrl(getRequiredEnv("USER_PORTAL_HYDRA_ISSUER"));
  const logoutUrl = new URL("oauth2/sessions/logout", issuer);
  const clientId = getRequiredEnv("USER_PORTAL_HYDRA_ID");
  const postLogoutRedirectUri = getRequiredEnv(
    "USER_PORTAL_POST_LOGOUT_REDIRECT_URI",
  );

  logoutUrl.searchParams.set("client_id", clientId);

  if (input.idTokenHint) {
    logoutUrl.searchParams.set("id_token_hint", input.idTokenHint);
  }

  logoutUrl.searchParams.set("post_logout_redirect_uri", postLogoutRedirectUri);

  return logoutUrl.toString();
}
