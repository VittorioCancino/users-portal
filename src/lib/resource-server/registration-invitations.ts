import "server-only";

import { ResourceServerRequestError } from "@/lib/resource-server/me";

export type RegistrationInvitationService = {
  id: string;
  key: string;
  name: string;
  type: string;
};

export type RegistrationInvitationLaboratory = {
  code: string;
  id: string;
  name: string;
};

export type RegistrationInvitationUser = {
  email: string;
  id: string;
  name: string;
  status: string;
  subject: string;
};

export type RegistrationInvitation = {
  approvedAt: string | null;
  code: string;
  createdAt: string;
  createdByClientId: string | null;
  createdBySubject: string | null;
  id: string;
  laboratory: RegistrationInvitationLaboratory | null;
  registeredAt: string | null;
  registeredUser: RegistrationInvitationUser | null;
  service: RegistrationInvitationService;
  status: string;
};

export type RegistrationInvitationPagination = {
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
};

export type RegistrationInvitationList = {
  items: RegistrationInvitation[];
  pagination: RegistrationInvitationPagination;
};

export type ListRegistrationInvitationsInput = {
  createdBy?: string;
  page?: number;
  pageSize?: number;
  status?: string;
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

async function resourceServerRequest(
  path: string,
  accessToken: string,
  init: RequestInit = {},
): Promise<{ payload: Record<string, unknown> | null; status: number }> {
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

  return { payload, status: response.status };
}

async function resourceServerJson(
  path: string,
  accessToken: string,
  init: RequestInit = {},
): Promise<Record<string, unknown>> {
  const { payload, status } = await resourceServerRequest(path, accessToken, init);

  if (!payload) {
    throw new ResourceServerRequestError(
      status,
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
      `Resource server invitation response is missing ${key}.`,
    );
  }

  return value;
}

function readNumber(record: Record<string, unknown>, key: string): number {
  const value = record[key];

  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new ResourceServerRequestError(
      502,
      `Resource server invitation pagination response is missing ${key}.`,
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
      `Resource server invitation response has invalid ${key}.`,
    );
  }

  return value;
}

function toService(value: unknown): RegistrationInvitationService {
  if (!isRecord(value)) {
    throw new ResourceServerRequestError(
      502,
      "Resource server invitation service response is invalid.",
    );
  }

  return {
    id: readString(value, "id"),
    key: readString(value, "key"),
    name: readString(value, "name"),
    type: readString(value, "type"),
  };
}

function toLaboratory(value: unknown): RegistrationInvitationLaboratory | null {
  if (value == null) return null;

  if (!isRecord(value)) {
    throw new ResourceServerRequestError(
      502,
      "Resource server invitation laboratory response is invalid.",
    );
  }

  return {
    code: readString(value, "code"),
    id: readString(value, "id"),
    name: readString(value, "name"),
  };
}

function toRegisteredUser(value: unknown): RegistrationInvitationUser | null {
  if (value == null) return null;

  if (!isRecord(value)) {
    throw new ResourceServerRequestError(
      502,
      "Resource server invitation user response is invalid.",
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

function toInvitation(payload: Record<string, unknown>): RegistrationInvitation {
  return {
    approvedAt: readNullableString(payload, "approvedAt"),
    code: readString(payload, "code"),
    createdAt: readString(payload, "createdAt"),
    createdByClientId: readNullableString(payload, "createdByClientId"),
    createdBySubject: readNullableString(payload, "createdBySubject"),
    id: readString(payload, "id"),
    laboratory: toLaboratory(payload.laboratory),
    registeredAt: readNullableString(payload, "registeredAt"),
    registeredUser: toRegisteredUser(payload.registeredUser),
    service: toService(payload.service),
    status: readString(payload, "status"),
  };
}

function toPagination(value: unknown): RegistrationInvitationPagination {
  if (!isRecord(value)) {
    throw new ResourceServerRequestError(
      502,
      "Resource server invitation pagination response is invalid.",
    );
  }

  return {
    page: readNumber(value, "page"),
    pageSize: readNumber(value, "pageSize"),
    totalItems: readNumber(value, "totalItems"),
    totalPages: readNumber(value, "totalPages"),
  };
}

function buildInvitationPath(serviceKey: string, invitationId?: string): string {
  const basePath = `/services/${encodeURIComponent(serviceKey)}/user-registration-invitations`;
  return invitationId ? `${basePath}/${encodeURIComponent(invitationId)}` : basePath;
}

export async function listRegistrationInvitations(
  accessToken: string,
  serviceKey: string,
  input: ListRegistrationInvitationsInput = {},
): Promise<RegistrationInvitationList> {
  const params = new URLSearchParams();
  params.set("page", String(input.page ?? 1));
  params.set("pageSize", String(input.pageSize ?? 10));
  params.set("createdBy", input.createdBy?.trim() || "all");

  if (input.status?.trim()) params.set("status", input.status.trim());

  const payload = await resourceServerJson(
    `${buildInvitationPath(serviceKey)}?${params.toString()}`,
    accessToken,
  );
  const items = payload.items;

  if (!Array.isArray(items)) {
    throw new ResourceServerRequestError(
      502,
      "Resource server registration invitations response is missing items.",
    );
  }

  return {
    items: items.map(toInvitation),
    pagination: toPagination(payload.pagination),
  };
}

export async function getRegistrationInvitation(
  accessToken: string,
  serviceKey: string,
  invitationId: string,
): Promise<RegistrationInvitation> {
  const payload = await resourceServerJson(
    buildInvitationPath(serviceKey, invitationId),
    accessToken,
  );

  return toInvitation(payload);
}

export async function createRegistrationInvitation(
  accessToken: string,
  serviceKey: string,
): Promise<RegistrationInvitation> {
  const payload = await resourceServerJson(
    buildInvitationPath(serviceKey),
    accessToken,
    { method: "POST" },
  );

  return toInvitation(payload);
}

export async function activateRegistrationInvitation(
  accessToken: string,
  serviceKey: string,
  invitationId: string,
): Promise<RegistrationInvitation> {
  const payload = await resourceServerJson(
    `${buildInvitationPath(serviceKey, invitationId)}/activate`,
    accessToken,
    { method: "POST" },
  );

  return toInvitation(payload);
}

export async function deleteRegistrationInvitation(
  accessToken: string,
  serviceKey: string,
  invitationId: string,
): Promise<void> {
  await resourceServerRequest(
    buildInvitationPath(serviceKey, invitationId),
    accessToken,
    { method: "DELETE" },
  );
}
