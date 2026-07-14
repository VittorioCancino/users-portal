import NextAuth from "next-auth";
import type { OIDCConfig } from "next-auth/providers";

import {
  getPortalAccountType,
  getPortalAccountTypeFromClaims,
  getPortalAccountTypeFromIdToken,
} from "@/lib/auth/account-type";

interface HydraProfile {
  account_type?: string;
  accountType?: string;
  acr?: string;
  sub: string;
  email?: string;
  name?: string;
}

function getRequiredEnv(name: string): string {
  const value = process.env[name]?.trim();

  if (!value) {
    throw new Error(`Missing ${name} environment variable.`);
  }

  return value;
}

function normalizeIssuerUrl(value: string): string {
  return value.replace(/\/+$/, "") + "/";
}

function HydraProvider(): OIDCConfig<HydraProfile> {
  const issuer = normalizeIssuerUrl(getRequiredEnv("USER_PORTAL_HYDRA_ISSUER"));

  return {
    id: "hydra",
    name: "Hydra",
    type: "oidc",
    issuer,
    wellKnown: `${issuer}.well-known/openid-configuration`,
    clientId: getRequiredEnv("USER_PORTAL_HYDRA_ID"),
    clientSecret: getRequiredEnv("USER_PORTAL_HYDRA_SECRET"),
    checks: ["pkce", "state"],
    client: {
      token_endpoint_auth_method: "client_secret_basic",
    },
    authorization: {
      params: {
        audience: getRequiredEnv("USER_PORTAL_HYDRA_AUDIENCE"),
        scope: getRequiredEnv("USER_PORTAL_HYDRA_SCOPE"),
      },
    },
    profile(profile) {
      return {
        id: profile.sub,
        email: profile.email,
        name: profile.name ?? profile.email ?? profile.sub,
      };
    },
  };
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: "/",
  },
  providers: [HydraProvider()],
  callbacks: {
    async jwt({ token, account, profile, user }) {
      if (user) {
        token.sub = user.id ?? token.sub;
        token.email = user.email ?? token.email;
        token.name = user.name ?? token.name;
      }

      if (profile?.sub) {
        token.sub = profile.sub;
      }

      token.accountType =
        getPortalAccountTypeFromClaims(profile) ?? token.accountType;

      if (account?.access_token) {
        token.hydraAccessToken = account.access_token;
      }

      if (account?.id_token) {
        token.hydraIdToken = account.id_token;
        token.accountType =
          getPortalAccountTypeFromIdToken(account.id_token) ?? token.accountType;
      }

      if (account?.refresh_token) {
        token.hydraRefreshToken = account.refresh_token;
      }

      token.accountType = getPortalAccountType({
        accountType: token.accountType,
        subject: token.sub,
      });

      return token;
    },
    async session({ session, token }) {
      session.accountType = getPortalAccountType({
        accountType: token.accountType,
        subject: token.sub,
      });

      if (!session.user || !token.sub) {
        return session;
      }

      session.user.id = token.sub;
      session.user.email = token.email ?? "";
      session.user.name = token.name ?? "Hydra User";

      return session;
    },
  },
});
