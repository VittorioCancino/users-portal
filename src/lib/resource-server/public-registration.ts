import "server-only";

import { getUserPortalRegistrationAccessToken } from "@/lib/hydra/client-credentials";
import { ResourceServerRequestError } from "@/lib/resource-server/me";

export type RegistrationLaboratory = {
  code: string;
  id: string;
  name: string;
};

export type RegistrationInvitationCreator = {
  clientId: string | null;
  name: string;
  subject: string | null;
};

export type ValidateRegistrationCodeResponse = {
  creator?: RegistrationInvitationCreator | null;
  laboratory?: RegistrationLaboratory | null;
  valid: boolean;
};

export type RegisteredUser = {
  email: string;
  id: string;
  name: string;
  status: string;
  subject: string;
};

export type RegisterWithInvitationResponse = {
  registered: boolean;
  user: RegisteredUser;
};

export type RegisterWithInvitationInput = {
  code: string;
  email: string;
  name: string;
  password: string;
};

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

function joinUrl(baseUrl: string, path: string): string {
  return `${stripTrailingSlash(baseUrl)}${path.startsWith("/") ? path : `/${path}`}`;
}

function getResourceServerUrl(): string {
  return stripTrailingSlash(getRequiredEnv("RESOURCE_SERVER_URL"));
}

function getValidateCodePath(): string {
  return getOptionalEnv("USER_PORTAL_REGISTRATION_CODE_VERIFY_PATH") ??
    "/user-registration/validate-code";
}

function getCompleteRegistrationPath(): string {
  return getOptionalEnv("USER_PORTAL_REGISTRATION_COMPLETE_PATH") ??
    "/user-registration/register";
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

async function postPublicRegistrationJson(
  path: string,
  body: Record<string, string>,
): Promise<Record<string, unknown>> {
  const accessToken = await getUserPortalRegistrationAccessToken();

  const response = await fetch(joinUrl(getResourceServerUrl(), path), {
    body: JSON.stringify(body),
    cache: "no-store",
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    method: "POST",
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

function readString(record: Record<string, unknown>, key: string): string {
  const value = record[key];

  if (typeof value !== "string") {
    throw new ResourceServerRequestError(
      502,
      `Resource server registration response is missing ${key}.`,
    );
  }

  return value;
}

function readNullableString(
  record: Record<string, unknown>,
  key: string,
): string | null {
  const value = record[key];
  if (value === null || value === undefined) return null;

  if (typeof value !== "string") {
    throw new ResourceServerRequestError(
      502,
      `Resource server registration response has invalid ${key}.`,
    );
  }

  return value;
}

function toLaboratory(value: unknown): RegistrationLaboratory | null {
  if (value == null) return null;

  if (!isRecord(value)) {
    throw new ResourceServerRequestError(
      502,
      "Resource server registration laboratory response is invalid.",
    );
  }

  return {
    code: readString(value, "code"),
    id: readString(value, "id"),
    name: readString(value, "name"),
  };
}

function toCreator(value: unknown): RegistrationInvitationCreator | null {
  if (value == null) return null;

  if (!isRecord(value)) {
    throw new ResourceServerRequestError(
      502,
      "Resource server registration creator response is invalid.",
    );
  }

  return {
    clientId: readNullableString(value, "clientId"),
    name: readString(value, "name"),
    subject: readNullableString(value, "subject"),
  };
}

function toRegisteredUser(value: unknown): RegisteredUser {
  if (!isRecord(value)) {
    throw new ResourceServerRequestError(
      502,
      "Resource server registration user response is invalid.",
    );
  }

  return {
    email: readString(value, "email"),
    id: readString(value, "id"),
    name: readString(value, "name"),
    status: readString(value, "status"),
    subject: readString(value, "subject"),
  };
}

export async function validateRegistrationCode(
  code: string,
): Promise<ValidateRegistrationCodeResponse> {
  const payload = await postPublicRegistrationJson(getValidateCodePath(), { code });

  return {
    creator: toCreator(payload.creator),
    laboratory: toLaboratory(payload.laboratory),
    valid: payload.valid === true,
  };
}

export async function registerWithInvitation(
  input: RegisterWithInvitationInput,
): Promise<RegisterWithInvitationResponse> {
  const payload = await postPublicRegistrationJson(
    getCompleteRegistrationPath(),
    input,
  );

  return {
    registered: payload.registered === true,
    user: toRegisteredUser(payload.user),
  };
}
