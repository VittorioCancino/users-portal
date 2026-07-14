import "server-only";

import { redirect } from "next/navigation";

import { auth } from "@/auth";
import { getServerHydraAccessToken } from "@/lib/auth/hydra-token";
import {
  isPortalAdmin,
  loadCurrentAccount,
  type CurrentAccount,
} from "@/lib/account/current-account";

export type AccountContext = {
  accessToken: string;
  account: CurrentAccount;
};

export async function getAdminAccountContext(): Promise<
  AccountContext | { error: string }
> {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login");
  }

  if (session.accountType === "maintainer") {
    redirect("/account/maintainer");
  }

  const accessToken = await getServerHydraAccessToken();

  if (!accessToken) {
    return {
      error: "The portal session does not include a Hydra access token. Sign out and sign in again.",
    };
  }

  const currentAccount = await loadCurrentAccount(accessToken);

  if (currentAccount.error || !currentAccount.data) {
    return { error: currentAccount.error ?? "Account data is missing." };
  }

  if (!isPortalAdmin(currentAccount.data)) {
    redirect("/account");
  }

  return {
    accessToken,
    account: currentAccount.data,
  };
}
