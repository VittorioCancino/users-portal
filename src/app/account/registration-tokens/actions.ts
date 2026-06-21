"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { getAdminAccountContext } from "@/app/account/account-context";
import {
  activateRegistrationInvitation,
  createRegistrationInvitation,
  deleteRegistrationInvitation,
  type RegistrationInvitation,
} from "@/lib/resource-server/registration-invitations";
import {
  getUserPortalServiceKey,
  ResourceServerRequestError,
} from "@/lib/resource-server/me";

const REGISTRATION_TOKENS_PATH = "/account/registration-tokens";

export type CreateTokenState = {
  error?: string;
  invitation?: RegistrationInvitation;
};

function getCreateTokenErrorMessage(error: unknown, serviceKey: string): string {
  if (error instanceof ResourceServerRequestError) {
    if (error.status === 403) {
      return `You need admin access for ${serviceKey} and the user-registration.invitations.write scope to create registration tokens.`;
    }

    return error.message;
  }

  return "Unable to create a registration token right now.";
}

function getTokenActionErrorMessage(
  error: unknown,
  serviceKey: string,
  scope: string,
  fallback: string,
): string {
  if (error instanceof ResourceServerRequestError) {
    if (error.status === 403) {
      return `You need admin access for ${serviceKey} and the ${scope} scope.`;
    }

    if (error.status === 404) {
      return "The requested registration token was not found.";
    }

    return error.message;
  }

  return fallback;
}

function readInvitationId(formData: FormData): string {
  const value = formData.get("invitationId");

  if (typeof value === "string" && value.trim()) {
    return value.trim();
  }

  throw new Error("Missing registration token id.");
}

function tokenDetailPath(invitationId: string): string {
  return `${REGISTRATION_TOKENS_PATH}/${encodeURIComponent(invitationId)}`;
}

function redirectWithParams(path: string, params: Record<string, string>): never {
  const searchParams = new URLSearchParams(params);
  redirect(`${path}?${searchParams.toString()}`);
}

export async function createRegistrationToken(
  previousState: CreateTokenState,
): Promise<CreateTokenState> {
  void previousState;

  const context = await getAdminAccountContext();

  if ("error" in context) {
    return { error: context.error };
  }

  const serviceKey = getUserPortalServiceKey();

  try {
    const invitation = await createRegistrationInvitation(
      context.accessToken,
      serviceKey,
    );

    revalidatePath(REGISTRATION_TOKENS_PATH);

    return { invitation };
  } catch (error) {
    console.error("Unable to create registration token", error);
    return { error: getCreateTokenErrorMessage(error, serviceKey) };
  }
}

export async function approveRegistrationToken(formData: FormData): Promise<void> {
  const invitationId = readInvitationId(formData);
  const detailPath = tokenDetailPath(invitationId);
  const context = await getAdminAccountContext();

  if ("error" in context) {
    redirectWithParams(detailPath, { error: context.error });
  }

  const serviceKey = getUserPortalServiceKey();

  try {
    await activateRegistrationInvitation(
      context.accessToken,
      serviceKey,
      invitationId,
    );
  } catch (error) {
    console.error("Unable to approve registration token", error);
    redirectWithParams(detailPath, {
      error: getTokenActionErrorMessage(
        error,
        serviceKey,
        "user-registration.invitations.approve",
        "Unable to approve this registration right now.",
      ),
    });
  }

  revalidatePath(REGISTRATION_TOKENS_PATH);
  revalidatePath(detailPath);
  redirectWithParams(detailPath, { notice: "Registration approved." });
}

export async function revokeRegistrationToken(formData: FormData): Promise<void> {
  const invitationId = readInvitationId(formData);
  const detailPath = tokenDetailPath(invitationId);
  const context = await getAdminAccountContext();

  if ("error" in context) {
    redirectWithParams(detailPath, { error: context.error });
  }

  const serviceKey = getUserPortalServiceKey();

  try {
    await deleteRegistrationInvitation(
      context.accessToken,
      serviceKey,
      invitationId,
    );
  } catch (error) {
    console.error("Unable to delete registration token", error);
    redirectWithParams(detailPath, {
      error: getTokenActionErrorMessage(
        error,
        serviceKey,
        "user-registration.invitations.delete",
        "Unable to delete this registration token right now.",
      ),
    });
  }

  revalidatePath(REGISTRATION_TOKENS_PATH);
  revalidatePath(detailPath);
  redirectWithParams(REGISTRATION_TOKENS_PATH, {
    notice: "Registration token deleted.",
  });
}
