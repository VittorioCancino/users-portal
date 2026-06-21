import "server-only";

import { headers } from "next/headers";
import { getToken } from "next-auth/jwt";

function getRequiredEnv(name: string): string {
  const value = process.env[name]?.trim();

  if (!value) {
    throw new Error(`Missing ${name} environment variable.`);
  }

  return value;
}

function shouldUseSecureCookie(): boolean {
  return process.env.AUTH_URL?.trim().startsWith("https://") ?? false;
}

async function getServerHydraTokenField(
  field: "hydraAccessToken" | "hydraIdToken",
): Promise<string | undefined> {
  const token = await getToken({
    req: { headers: await headers() },
    secret: getRequiredEnv("AUTH_SECRET"),
    secureCookie: shouldUseSecureCookie(),
  });
  const value = token?.[field];

  return typeof value === "string" && value.trim() ? value : undefined;
}

export async function getServerHydraAccessToken(): Promise<string | undefined> {
  return getServerHydraTokenField("hydraAccessToken");
}

export async function getServerHydraIdToken(): Promise<string | undefined> {
  return getServerHydraTokenField("hydraIdToken");
}
