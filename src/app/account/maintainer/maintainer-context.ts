import "server-only";

import { redirect } from "next/navigation";

import { auth } from "@/auth";
import { getServerHydraAccessToken } from "@/lib/auth/hydra-token";

export type MaintainerAccountContext = {
  accessToken: string;
  user: {
    email?: string | null;
    id: string;
    name?: string | null;
  };
};

export async function getMaintainerAccountContext(): Promise<
  MaintainerAccountContext | { error: string }
> {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/");
  }

  if (session.accountType !== "maintainer") {
    redirect("/account");
  }

  const accessToken = await getServerHydraAccessToken();

  if (!accessToken) {
    return {
      error: "The maintainer session does not include a Hydra access token. Sign out and sign in again.",
    };
  }

  return {
    accessToken,
    user: session.user,
  };
}
