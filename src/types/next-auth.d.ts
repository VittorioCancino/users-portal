import type { DefaultSession } from "next-auth";
import type { PortalAccountType } from "@/lib/auth/account-type";

declare module "next-auth" {
  interface Session {
    accountType: PortalAccountType;
    user: {
      id: string;
    } & DefaultSession["user"];
  }

  interface User {
    id: string;
    email?: string;
    name?: string;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    accountType?: PortalAccountType;
    email?: string;
    hydraAccessToken?: string;
    hydraIdToken?: string;
    hydraRefreshToken?: string;
    name?: string;
  }
}
