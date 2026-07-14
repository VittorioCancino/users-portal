"use server";

import { redirect } from "next/navigation";

import {
  getUserPortalClientId,
  ResourceServerRequestError,
} from "@/lib/resource-server/me";
import {
  addUserToServiceRole,
  createResourceUser,
  type CreatedResourceUser,
} from "@/lib/resource-server/maintainer";

import { getMaintainerAccountContext } from "./maintainer-context";

const ADMIN_ROLE_NAME = "admin";
const USER_ROLE_NAME = "user";

function readFormString(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function isEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function hasFullName(value: string): boolean {
  return value.split(/\s+/).filter(Boolean).length >= 2;
}

function hasStrongPassword(value: string): boolean {
  return value.length >= 8 && /\d/.test(value) && /[^A-Za-z0-9\s]/.test(value);
}

function redirectWithParams(path: string, params: Record<string, string>): never {
  const searchParams = new URLSearchParams(params);
  redirect(`${path}?${searchParams.toString()}`);
}

function getMaintainerActionErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof ResourceServerRequestError) {
    if (error.status === 401) {
      return "Your maintainer access token is no longer active. Sign out and sign in again.";
    }

    if (error.status === 403) {
      return "The user-portal Hydra client needs the required maintainer management scopes. Re-register clients and sign in again.";
    }

    return error.message;
  }

  return fallback;
}

function getServiceAssignmentErrorMessage(
  error: unknown,
  roleName: string,
  fallback: string,
): string {
  if (
    error instanceof ResourceServerRequestError &&
    error.status === 404 &&
    error.message === "Service role was not found"
  ) {
    return `The user-portal ${roleName} role is missing. Run make register-clients and make bootstrap-services, then sign in again.`;
  }

  return getMaintainerActionErrorMessage(error, fallback);
}

export async function createMaintainerUser(formData: FormData): Promise<void> {
  const path = "/account/maintainer/users/create";
  const name = readFormString(formData, "name").replace(/\s+/g, " ");
  const email = readFormString(formData, "email").toLowerCase();
  const password = readFormString(formData, "password");

  if (!name) {
    redirectWithParams(path, { error: "Enter the user's full name." });
  }

  if (!hasFullName(name)) {
    redirectWithParams(path, { error: "Enter a full name with at least two words." });
  }

  if (!isEmail(email)) {
    redirectWithParams(path, { error: "Enter a valid email address." });
  }

  if (!hasStrongPassword(password)) {
    redirectWithParams(path, {
      error: "Password must be at least 8 characters and include a number and a special symbol.",
    });
  }

  const context = await getMaintainerAccountContext();

  if ("error" in context) {
    redirectWithParams(path, { error: context.error });
  }

  let createdUser: CreatedResourceUser;

  try {
    createdUser = await createResourceUser(context.accessToken, {
      email,
      name,
      password,
    });
  } catch (error) {
    console.error("Unable to create maintainer-managed user", error);
    redirectWithParams(path, {
      error: getMaintainerActionErrorMessage(
        error,
        "Unable to create this user right now.",
      ),
    });
  }

  const clientId = getUserPortalClientId();

  try {
    await addUserToServiceRole(
      context.accessToken,
      clientId,
      createdUser.id,
      USER_ROLE_NAME,
    );
  } catch (error) {
    console.error("Unable to enroll created user in user-portal service", error);
    redirectWithParams(path, {
      error: getServiceAssignmentErrorMessage(
        error,
        USER_ROLE_NAME,
        `User ${createdUser.email} was created, but could not be added to the user-portal service.`,
      ),
    });
  }

  redirectWithParams(path, {
    notice: `User ${createdUser.email} was created and added to user-portal.`,
  });
}

export async function makeUserPortalAdministrator(formData: FormData): Promise<void> {
  const path = "/account/maintainer/administrators/add";
  const userId = readFormString(formData, "userId");

  if (!userId) {
    redirectWithParams(path, { error: "Choose a user to make administrator." });
  }

  const context = await getMaintainerAccountContext();

  if ("error" in context) {
    redirectWithParams(path, { error: context.error });
  }

  const clientId = getUserPortalClientId();

  try {
    await addUserToServiceRole(
      context.accessToken,
      clientId,
      userId,
      ADMIN_ROLE_NAME,
    );
  } catch (error) {
    console.error("Unable to assign user-portal administrator", error);
    redirectWithParams(path, {
      error: getServiceAssignmentErrorMessage(
        error,
        ADMIN_ROLE_NAME,
        "Unable to make this user a user-portal administrator right now.",
      ),
    });
  }

  redirectWithParams(path, { notice: "User was assigned as user-portal administrator." });
}
