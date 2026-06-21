import "server-only";

const DEFAULT_USER_PORTAL_SERVICE_KEY = "user-portal";

export type UserMeProfile = {
  email: string;
  name: string;
  status: string;
  subject: string;
};

export type UserMeServiceRoles = {
  roles: string[];
  service: {
    key: string;
    name: string;
  };
  subject: string;
};

export class ResourceServerRequestError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = "ResourceServerRequestError";
  }
}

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

function stripTrailingSlash(value: string): string {
  return value.replace(/\/+$/, "");
}

function getResourceServerUrl(): string {
  return stripTrailingSlash(getRequiredEnv("RESOURCE_SERVER_URL"));
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

async function readJsonObject(response: Response): Promise<Record<string, unknown> | null> {
  const payload = await response.json().catch(() => null);
  return isRecord(payload) ? payload : null;
}

function readErrorMessage(
  payload: Record<string, unknown> | null,
  status: number,
): string {
  const message = payload?.message ?? payload?.error_description ?? payload?.error;
  return typeof message === "string" && message.trim()
    ? message
    : `Resource server request failed with status ${status}.`;
}

function readString(record: Record<string, unknown>, key: string): string {
  const value = record[key];

  if (typeof value !== "string") {
    throw new ResourceServerRequestError(
      502,
      `Resource server response is missing ${key}.`,
    );
  }

  return value;
}

async function resourceServerFetch(
  path: string,
  accessToken: string,
): Promise<Record<string, unknown>> {
  const response = await fetch(`${getResourceServerUrl()}${path}`, {
    cache: "no-store",
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
  });

  const payload = await readJsonObject(response);

  if (!response.ok) {
    throw new ResourceServerRequestError(
      response.status,
      readErrorMessage(payload, response.status),
    );
  }

  if (!payload) {
    throw new ResourceServerRequestError(
      response.status,
      "Resource server response must be a JSON object.",
    );
  }

  return payload;
}

export function getUserPortalServiceKey(): string {
  return getOptionalEnv("USER_PORTAL_SERVICE_KEY") ?? DEFAULT_USER_PORTAL_SERVICE_KEY;
}

export async function getOwnProfile(accessToken: string): Promise<UserMeProfile> {
  const payload = await resourceServerFetch("/users/me/profile", accessToken);

  return {
    email: readString(payload, "email"),
    name: readString(payload, "name"),
    status: readString(payload, "status"),
    subject: readString(payload, "subject"),
  };
}

export async function getOwnServiceRoles(
  accessToken: string,
  serviceKey = getUserPortalServiceKey(),
): Promise<UserMeServiceRoles> {
  const payload = await resourceServerFetch(
    `/users/me/services/${encodeURIComponent(serviceKey)}/roles`,
    accessToken,
  );
  const service = payload.service;
  const roles = payload.roles;

  if (!isRecord(service) || !Array.isArray(roles)) {
    throw new ResourceServerRequestError(
      502,
      "Resource server service-role response is invalid.",
    );
  }

  return {
    roles: roles.filter((role): role is string => typeof role === "string"),
    service: {
      key: readString(service, "key"),
      name: readString(service, "name"),
    },
    subject: readString(payload, "subject"),
  };
}
