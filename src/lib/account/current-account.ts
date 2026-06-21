import "server-only";

import {
  getOwnProfile,
  getOwnServiceRoles,
  getUserPortalServiceKey,
  ResourceServerRequestError,
  type UserMeProfile,
  type UserMeServiceRoles,
} from "@/lib/resource-server/me";

export type CurrentAccount = {
  profile: UserMeProfile;
  serviceRoles: UserMeServiceRoles;
};

export function getRoleLabel(roles: string[]): string {
  return roles.length > 0 ? roles.join(", ") : "No service roles assigned";
}

export function isPortalAdmin(account: CurrentAccount): boolean {
  return account.serviceRoles.roles.includes("admin");
}

function getAccountErrorMessage(error: unknown, serviceKey: string): string {
  if (error instanceof ResourceServerRequestError) {
    if (error.status === 401) {
      return "Your Hydra access token is no longer active. Sign out and sign in again.";
    }

    if (error.status === 403) {
      return `The user-portal Hydra client needs users.me.profile.read and users.me.services.${serviceKey}.roles.read scopes.`;
    }

    if (error.status === 404) {
      return `The ${serviceKey} service or the signed-in user was not found in the resource server.`;
    }

    return error.message;
  }

  return "Unable to load your user-portal account data right now.";
}

export async function loadCurrentAccount(
  accessToken: string,
): Promise<{ data?: CurrentAccount; error?: string }> {
  const serviceKey = getUserPortalServiceKey();

  try {
    const [profile, serviceRoles] = await Promise.all([
      getOwnProfile(accessToken),
      getOwnServiceRoles(accessToken, serviceKey),
    ]);

    return { data: { profile, serviceRoles } };
  } catch (error) {
    console.error("Unable to load user-portal account data", error);
    return { error: getAccountErrorMessage(error, serviceKey) };
  }
}
