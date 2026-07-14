import "server-only";

import { ResourceServerRequestError } from "@/lib/resource-server/me";

export type ResourceUserService = {
  clientId: string;
  id: string;
  laboratory?: ResourceUserLaboratory | null;
  name: string;
  roles: string[];
  type: string;
};

export type ResourceUserLaboratory = {
  clientId?: string;
  code: string;
  id: string;
  isActive?: boolean;
  location?: string | null;
  name: string;
  timezone?: string;
};

export type ResourceUserSummary = {
  email: string;
  id: string;
  name: string;
  services: ResourceUserService[];
  status: string;
  subject: string;
};

export type ResourceUserDetail = ResourceUserSummary;

export type ResourceUserPagination = {
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
};

export type ResourceUserList = {
  items: ResourceUserSummary[];
  pagination: ResourceUserPagination;
};

export type ListUsersInput = {
  clientId?: string;
  page?: number;
  pageSize?: number;
  search?: string;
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

function readString(record: Record<string, unknown>, key: string): string {
  const value = record[key];

  if (typeof value !== "string") {
    throw new ResourceServerRequestError(
      502,
      `Resource server user response is missing ${key}.`,
    );
  }

  return value;
}

function readNumber(record: Record<string, unknown>, key: string): number {
  const value = record[key];

  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new ResourceServerRequestError(
      502,
      `Resource server pagination response is missing ${key}.`,
    );
  }

  return value;
}

function toLaboratory(value: unknown): ResourceUserLaboratory | null {
  if (value == null) return null;

  if (!isRecord(value)) {
    throw new ResourceServerRequestError(
      502,
      "Resource server laboratory response is invalid.",
    );
  }

  return {
    clientId: typeof value.clientId === "string" ? value.clientId : undefined,
    code: readString(value, "code"),
    id: readString(value, "id"),
    isActive: typeof value.isActive === "boolean" ? value.isActive : undefined,
    location: typeof value.location === "string" || value.location === null
      ? value.location
      : undefined,
    name: readString(value, "name"),
    timezone: typeof value.timezone === "string" ? value.timezone : undefined,
  };
}

function toService(value: unknown): ResourceUserService {
  if (!isRecord(value)) {
    throw new ResourceServerRequestError(
      502,
      "Resource server service response is invalid.",
    );
  }

  const roles = value.roles;

  return {
    clientId: readString(value, "clientId"),
    id: readString(value, "id"),
    laboratory: toLaboratory(value.laboratory),
    name: readString(value, "name"),
    roles: Array.isArray(roles)
      ? roles.filter((role): role is string => typeof role === "string")
      : [],
    type: readString(value, "type"),
  };
}

function toUserSummary(value: unknown): ResourceUserSummary {
  if (!isRecord(value)) {
    throw new ResourceServerRequestError(
      502,
      "Resource server user response is invalid.",
    );
  }

  const services = value.services;

  return {
    email: readString(value, "email"),
    id: readString(value, "id"),
    name: readString(value, "name"),
    services: Array.isArray(services) ? services.map(toService) : [],
    status: readString(value, "status"),
    subject: readString(value, "subject"),
  };
}

function toPagination(value: unknown): ResourceUserPagination {
  if (!isRecord(value)) {
    throw new ResourceServerRequestError(
      502,
      "Resource server pagination response is invalid.",
    );
  }

  return {
    page: readNumber(value, "page"),
    pageSize: readNumber(value, "pageSize"),
    totalItems: readNumber(value, "totalItems"),
    totalPages: readNumber(value, "totalPages"),
  };
}

export async function listUsers(
  accessToken: string,
  input: ListUsersInput = {},
): Promise<ResourceUserList> {
  const params = new URLSearchParams();
  params.set("page", String(input.page ?? 1));
  params.set("pageSize", String(input.pageSize ?? 10));

  if (input.search?.trim()) params.set("search", input.search.trim());
  if (input.status?.trim()) params.set("status", input.status.trim());
  if (input.clientId?.trim()) params.set("clientId", input.clientId.trim());

  const payload = await resourceServerFetch(`/users?${params.toString()}`, accessToken);
  const items = payload.items;

  if (!Array.isArray(items)) {
    throw new ResourceServerRequestError(
      502,
      "Resource server users response is missing items.",
    );
  }

  return {
    items: items.map(toUserSummary),
    pagination: toPagination(payload.pagination),
  };
}

export async function getUserDetail(
  accessToken: string,
  userId: string,
): Promise<ResourceUserDetail> {
  const payload = await resourceServerFetch(
    `/users/${encodeURIComponent(userId)}`,
    accessToken,
  );

  return toUserSummary(payload);
}
