import { LogOut } from "lucide-react";

import type { CurrentAccount } from "@/lib/account/current-account";
import { getRoleLabel } from "@/lib/account/current-account";

const signOutButtonClassName =
  "inline-flex size-12 appearance-none items-center justify-center rounded-2xl border border-portal-card-border bg-portal-card text-portal-ink transition hover:border-portal-primary hover:text-portal-primary";
const maintainerSignOutButtonClassName =
  "inline-flex size-12 appearance-none items-center justify-center rounded-2xl bg-portal-yellow text-portal-background transition hover:bg-portal-yellow-focus";

export function SignOutForm({ maintainer = false }: { maintainer?: boolean }) {
  return (
    <form action="/api/logout/hydra" className="contents" method="post">
      <button
        aria-label="Sign out"
        className={maintainer ? maintainerSignOutButtonClassName : signOutButtonClassName}
        title="Sign out"
        type="submit"
      >
        <LogOut aria-hidden="true" className="size-5" strokeWidth={1.8} />
      </button>
    </form>
  );
}

export function AccountError({ message }: { message: string }) {
  return (
    <main className="min-h-dvh px-5 py-8 sm:px-8 sm:py-10">
      <section className="mx-auto grid w-full max-w-6xl gap-8">
        <header className="rounded-[2rem] border border-portal-card-border bg-portal-card p-6 shadow-[0_2rem_5rem_rgba(14,226,231,0.14)] sm:p-8">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-portal-primary">
            Account
          </p>
          <h1 className="mt-4 text-4xl font-semibold tracking-[-0.04em] text-portal-ink sm:text-5xl">
            Unable to load account
          </h1>
          <p className="mt-4 max-w-3xl text-sm leading-7 text-portal-muted sm:text-base">
            The portal session is valid, but user data could not be loaded from
            the resource server.
          </p>
        </header>
        <div className="rounded-[2rem] border border-portal-warning-border bg-portal-card p-6 shadow-sm sm:p-8">
          <p className="rounded-2xl bg-portal-warning-background p-4 text-sm leading-7 text-portal-warning-text" role="alert">
            {message}
          </p>
        </div>
      </section>
    </main>
  );
}

export function AdminShell({
  account,
  children,
  description,
  title,
}: {
  account: CurrentAccount;
  children: React.ReactNode;
  description: string;
  title: string;
}) {
  return (
    <main className="min-h-dvh px-5 py-8 sm:px-8 sm:py-10">
      <section className="mx-auto grid w-full max-w-7xl gap-8">
        <header className="rounded-[2rem] border border-portal-card-border bg-portal-card p-6 shadow-[0_2rem_5rem_rgba(14,226,231,0.14)] sm:p-8">
          <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-4 border-b border-portal-card-border pb-5 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex min-w-0 items-center gap-3">
                <div className="grid size-12 shrink-0 place-items-center rounded-2xl bg-portal-primary text-sm font-black tracking-[-0.08em] text-portal-ink">
                  UP
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold uppercase tracking-[0.22em] text-portal-primary">
                    User Portal Admin
                  </p>
                  <p className="mt-1 truncate text-sm text-portal-muted">
                    {account.profile.name} · {account.profile.email}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 lg:justify-end">
                <SignOutForm />
              </div>
            </div>

            <div>
              <h1 className="text-4xl font-semibold tracking-[-0.04em] text-portal-ink sm:text-5xl">
                {title}
              </h1>
              <p className="mt-4 max-w-4xl text-sm leading-7 text-portal-muted sm:text-base">
                {description}
              </p>
            </div>
          </div>
        </header>

        {children}
      </section>
    </main>
  );
}

export function UserShell({
  account,
}: {
  account: CurrentAccount;
}) {
  return (
    <main className="min-h-dvh px-5 py-8 sm:px-8 sm:py-10">
      <section className="mx-auto grid w-full max-w-5xl gap-8">
        <header className="flex flex-col gap-5 rounded-[2rem] border border-portal-card-border bg-portal-card p-6 shadow-[0_2rem_5rem_rgba(14,226,231,0.14)] sm:p-8 md:flex-row md:items-start md:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-portal-primary">
              User Account
            </p>
            <h1 className="mt-4 text-4xl font-semibold tracking-[-0.04em] text-portal-ink sm:text-5xl">
              Your portal profile
            </h1>
            <p className="mt-4 max-w-3xl text-sm leading-7 text-portal-muted sm:text-base">
              Admin-only tools stay hidden unless your user-portal service role
              grants access.
            </p>
          </div>
          <SignOutForm />
        </header>

        <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
          <section className="rounded-[2rem] border border-portal-card-border bg-portal-card p-6 shadow-sm sm:p-8">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-portal-primary">
              Service Access
            </p>
            <h2 className="mt-4 text-3xl font-semibold tracking-[-0.04em] text-portal-ink">
              Standard user
            </h2>
            <p className="mt-3 text-sm leading-7 text-portal-muted">
              Roles for {account.serviceRoles.service.name}: {getRoleLabel(account.serviceRoles.roles)}.
            </p>
          </section>
          <ProfilePanel account={account} />
        </div>
      </section>
    </main>
  );
}

export function ProfilePanel({ account }: { account: CurrentAccount }) {
  return (
    <dl className="grid gap-4 rounded-2xl border border-portal-card-border bg-portal-card p-5 text-sm shadow-sm sm:grid-cols-2">
      <div>
        <dt className="font-semibold text-portal-ink">Name</dt>
        <dd className="mt-1 text-portal-muted">{account.profile.name}</dd>
      </div>
      <div>
        <dt className="font-semibold text-portal-ink">Email</dt>
        <dd className="mt-1 break-all text-portal-muted">{account.profile.email}</dd>
      </div>
      <div>
        <dt className="font-semibold text-portal-ink">Status</dt>
        <dd className="mt-1 text-portal-muted">{account.profile.status}</dd>
      </div>
      <div>
        <dt className="font-semibold text-portal-ink">Subject</dt>
        <dd className="mt-1 break-all text-portal-muted">{account.profile.subject}</dd>
      </div>
    </dl>
  );
}
