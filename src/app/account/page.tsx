import Link from "next/link";
import { redirect } from "next/navigation";
import { Layers3, Ticket, Users } from "lucide-react";

import { auth } from "@/auth";
import { getServerHydraAccessToken } from "@/lib/auth/hydra-token";
import {
  isPortalAdmin,
  loadCurrentAccount,
} from "@/lib/account/current-account";

import { AccountError, AdminShell, UserShell } from "./account-ui";

function AdminMenu() {
  const menuItems = [
    {
      description:
        "Browse users with pagination, service memberships, roles, and profile drill-down.",
      href: "/account/users",
      icon: Users,
      label: "Users",
      title: "User Directory",
    },
    {
      description:
        "Create registration tokens, audit issued tokens, review pending registrations, and inspect your own tokens.",
      href: "/account/registration-tokens",
      icon: Ticket,
      label: "Tokens",
      title: "Registration Tokens",
      workflows: ["Create Token", "All Tokens", "Pending Registrations", "My Tokens"],
    },
    {
      description:
        "Review service access boundaries and the roles that can be assigned across portal workflows.",
      href: "/account/services-roles",
      icon: Layers3,
      label: "Access",
      title: "Services & Roles",
    },
  ];

  return (
    <section className="grid gap-5 rounded-[2rem] border border-portal-card-border bg-portal-card p-6 shadow-sm sm:p-8">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.22em] text-portal-primary">
          Quick Menu
        </p>
        <h2 className="mt-3 text-3xl font-semibold tracking-[-0.04em] text-portal-ink">
          Choose an admin workspace
        </h2>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <Link
              className="group flex min-h-[16rem] flex-col rounded-[1.5rem] border border-portal-input-border bg-portal-input p-5 transition hover:border-portal-primary hover:bg-portal-card hover:shadow-[0_1rem_2.5rem_rgba(57,190,248,0.10)]"
              href={item.href}
              key={item.href}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-portal-primary">
                    {item.label}
                  </p>
                  <h3 className="mt-3 text-2xl font-semibold tracking-[-0.04em] text-portal-ink">
                    {item.title}
                  </h3>
                </div>
                <span className="grid size-10 place-items-center rounded-full bg-portal-card text-portal-primary transition group-hover:bg-portal-primary-focus group-hover:text-portal-ink">
                  <Icon aria-hidden="true" className="size-5" strokeWidth={1.8} />
                </span>
              </div>
              <p className="mt-4 text-sm leading-7 text-portal-muted">
                {item.description}
              </p>
              {item.workflows ? (
                <div className="mt-auto flex flex-wrap gap-2 pt-5">
                  {item.workflows.map((workflow) => (
                    <span
                      className="rounded-full border border-portal-card-border bg-portal-card px-2.5 py-1 text-xs font-semibold text-portal-muted"
                      key={workflow}
                    >
                      {workflow}
                    </span>
                  ))}
                </div>
              ) : null}
            </Link>
          );
        })}
      </div>
    </section>
  );
}

export default async function AccountPage() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login");
  }

  if (session.accountType === "maintainer") {
    redirect("/account/maintainer");
  }

  const hydraAccessToken = await getServerHydraAccessToken();

  if (!hydraAccessToken) {
    return (
      <AccountError message="The portal session does not include a Hydra access token. Sign out and sign in again." />
    );
  }

  const account = await loadCurrentAccount(hydraAccessToken);

  if (account.error || !account.data) {
    return <AccountError message={account.error ?? "Account data is missing."} />;
  }

  if (!isPortalAdmin(account.data)) {
    return <UserShell account={account.data} />;
  }

  return (
    <AdminShell
      account={account.data}
      description="Manage users, registration tokens, and service access from a focused portal workspace."
      title="Administrator workspace"
    >
      <AdminMenu />
    </AdminShell>
  );
}
