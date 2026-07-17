import Image from "next/image";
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
    <main className="grid min-h-dvh place-items-center bg-[#070B31] bg-[radial-gradient(circle_at_42%_34%,rgba(102,64,190,0.32)_0%,rgba(66,43,148,0.18)_22%,transparent_46%),radial-gradient(circle_at_18%_86%,rgba(71,42,170,0.24)_0%,transparent_36%),linear-gradient(145deg,#151444_0%,#0B1037_52%,#070B2A_100%)] px-5 py-10 sm:px-8 sm:py-14">
      <section className="w-full max-w-6xl rounded-[2rem] border border-[#5E639B]/75 bg-[#0B1534]/78 p-6 shadow-[0_2rem_6rem_rgba(7,11,49,0.48)] backdrop-blur-sm sm:p-10 lg:p-14">
        <div className="mx-auto grid size-28 place-items-center rounded-full border border-[#7658B8]/75 bg-[#151943]/78 shadow-[inset_0_1px_0_rgba(186,194,216,0.08)]">
          <Image
            alt=""
            className="size-16 translate-x-2"
            height={64}
            src="/images/account/account-unavailable-icon.png"
            width={64}
          />
        </div>

        <div className="mt-9">
          <p className="text-sm font-bold uppercase tracking-[0.24em] text-portal-primary sm:text-base">
            Account
          </p>
          <h1 className="mt-5 text-4xl font-semibold tracking-[-0.045em] text-portal-ink sm:text-5xl lg:text-6xl">
            Unable to load account
          </h1>
          <p className="mt-6 max-w-4xl text-base leading-8 text-portal-muted sm:text-lg">
            The portal session is valid, but user data could not be loaded from
            the resource server.
          </p>

          <p
            className="mt-10 flex items-center gap-4 rounded-2xl border border-[#7658B8]/45 bg-[linear-gradient(90deg,rgba(67,41,93,0.9),rgba(105,51,111,0.78))] px-5 py-5 text-sm leading-7 text-portal-warning-text sm:text-base"
            role="alert"
          >
            <span
              aria-hidden="true"
              className="grid size-6 shrink-0 place-items-center rounded-full border border-[#FF526D]"
            >
              <span className="size-2.5 rounded-full bg-[#FF526D]" />
            </span>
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
