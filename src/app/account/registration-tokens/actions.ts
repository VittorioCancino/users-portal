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
  getUserPortalClientId,
  ResourceServerRequestError,
} from "@/lib/resource-server/me";

const REGISTRATION_TOKENS_PATH = "/account/registration-tokens";

export type CreateTokenState = {
  error?: string;
  invitation?: RegistrationInvitation;
};

function getCreateTokenErrorMessage(error: unknown, clientId: string): string {
  if (error instanceof ResourceServerRequestError) {
    if (error.status === 403) {
      return `You need admin access for ${clientId} and the user-registration.invitations.write scope to create registration tokens.`;
    }

    return error.message;
  }

  return "Unable to create a registration token right now.";
}

function getTokenActionErrorMessage(
  error: unknown,
  clientId: string,
  scope: string,
  fallback: string,
): string {
  if (error instanceof ResourceServerRequestError) {
    if (error.status === 403) {
      return `You need admin access for ${clientId} and the ${scope} scope.`;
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

  const clientId = getUserPortalClientId();

  try {
    const invitation = await createRegistrationInvitation(
      context.accessToken,
      clientId,
    );

    revalidatePath(REGISTRATION_TOKENS_PATH);

    return { invitation };
  } catch (error) {
    console.error("Unable to create registration token", error);
    return { error: getCreateTokenErrorMessage(error, clientId) };
  }
}

export async function approveRegistrationToken(formData: FormData): Promise<void> {
  const invitationId = readInvitationId(formData);
  const detailPath = tokenDetailPath(invitationId);
  const context = await getAdminAccountContext();

  if ("error" in context) {
    redirectWithParams(detailPath, { error: context.error });
  }

  const clientId = getUserPortalClientId();

  try {
    await activateRegistrationInvitation(
      context.accessToken,
      clientId,
      invitationId,
    );
  } catch (error) {
    console.error("Unable to approve registration token", error);
    redirectWithParams(detailPath, {
      error: getTokenActionErrorMessage(
        error,
        clientId,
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

  const clientId = getUserPortalClientId();

  try {
    await deleteRegistrationInvitation(
      context.accessToken,
      clientId,
      invitationId,
    );
  } catch (error) {
    console.error("Unable to delete registration token", error);
    redirectWithParams(detailPath, {
      error: getTokenActionErrorMessage(
        error,
        clientId,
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
