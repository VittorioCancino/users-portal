import "server-only";

import { ResourceServerRequestError } from "@/lib/resource-server/me";

export type CreateResourceUserInput = {
  email: string;
  name: string;
  password: string;
};

export type CreatedResourceUser = {
  email: string;
  id: string;
  name: string;
  status: string;
  subject: string;
};

export type AddUserToServiceRoleResponse = {
  role: {
    id: string;
    name: string;
  };
  service: {
    clientId: string;
    id: string;
    name: string;
    type: string;
  };
  userId: string;
};

function getRequiredEnv(name: string): string {
  const value = process.env[name]?.trim();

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

async function resourceServerJson(
  path: string,
  accessToken: string,
  init: RequestInit = {},
): Promise<Record<string, unknown>> {
  const response = await fetch(`${getResourceServerUrl()}${path}`, {
    ...init,
    cache: "no-store",
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${accessToken}`,
      ...init.headers,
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

function readString(record: Record<string, unknown>, key: string): string {
  const value = record[key];

  if (typeof value !== "string") {
    throw new ResourceServerRequestError(
      502,
      `Resource server maintainer response is missing ${key}.`,
    );
  }

  return value;
}

function toCreatedUser(payload: Record<string, unknown>): CreatedResourceUser {
  return {
    email: readString(payload, "email"),
    id: readString(payload, "id"),
    name: readString(payload, "name"),
    status: readString(payload, "status"),
    subject: readString(payload, "subject"),
  };
}

function toAddUserToServiceRoleResponse(
  payload: Record<string, unknown>,
): AddUserToServiceRoleResponse {
  if (!isRecord(payload.service) || !isRecord(payload.role)) {
    throw new ResourceServerRequestError(
      502,
      "Resource server service assignment response is invalid.",
    );
  }

  return {
    role: {
      id: readString(payload.role, "id"),
      name: readString(payload.role, "name"),
    },
    service: {
      clientId: readString(payload.service, "clientId"),
      id: readString(payload.service, "id"),
      name: readString(payload.service, "name"),
      type: readString(payload.service, "type"),
    },
    userId: readString(payload, "userId"),
  };
}

export async function createResourceUser(
  accessToken: string,
  input: CreateResourceUserInput,
): Promise<CreatedResourceUser> {
  const payload = await resourceServerJson("/users", accessToken, {
    body: JSON.stringify(input),
    headers: { "Content-Type": "application/json" },
    method: "POST",
  });

  return toCreatedUser(payload);
}

export async function addUserToServiceRole(
  accessToken: string,
  clientId: string,
  userId: string,
  roleName: string,
): Promise<AddUserToServiceRoleResponse> {
  const payload = await resourceServerJson(
    `/services/${encodeURIComponent(clientId)}/users`,
    accessToken,
    {
      body: JSON.stringify({ roleName, userId }),
      headers: { "Content-Type": "application/json" },
      method: "POST",
    },
  );

  return toAddUserToServiceRoleResponse(payload);
}
