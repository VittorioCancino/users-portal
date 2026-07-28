import Image from "next/image";
import { LogOut, UserRound } from "lucide-react";

import type { CurrentAccount } from "@/lib/account/current-account";
import { getRoleLabel } from "@/lib/account/current-account";

import emailIcon from "./icons/correo-electronico.png";
import userIcon from "./icons/usuario.png";

const signOutButtonClassName =
  "inline-flex size-12 appearance-none items-center justify-center rounded-2xl border border-portal-line bg-white text-portal-ink transition hover:border-portal-blue hover:text-portal-blue";
const darkSignOutButtonClassName =
  "inline-flex size-14 appearance-none items-center justify-center rounded-2xl border border-white/35 bg-white/5 text-white shadow-[0_0_1.5rem_rgba(106,189,255,0.18)] backdrop-blur-sm transition hover:border-white/70 hover:bg-white/10";

export function SignOutForm({ variant = "light" }: { variant?: "light" | "dark" }) {
  return (
    <form action="/api/logout/hydra" className="contents" method="post">
      <button
        aria-label="Sign out"
        className={variant === "dark" ? darkSignOutButtonClassName : signOutButtonClassName}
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
        <header className="rounded-[2rem] border border-portal-line bg-white p-6 shadow-[0_2rem_5rem_rgba(37,99,235,0.12)] sm:p-8">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-portal-blue">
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
        <div className="rounded-[2rem] border border-rose-200 bg-white p-6 shadow-sm sm:p-8">
          <p className="rounded-2xl bg-rose-50 p-4 text-sm leading-7 text-rose-700" role="alert">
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
        <header className="rounded-[2rem] border border-portal-line bg-white p-6 shadow-[0_2rem_5rem_rgba(37,99,235,0.12)] sm:p-8">
          <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-4 border-b border-portal-line pb-5 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex min-w-0 items-center gap-3">
                <div className="grid size-12 shrink-0 place-items-center rounded-2xl bg-portal-ink text-sm font-black tracking-[-0.08em] text-white">
                  UP
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold uppercase tracking-[0.22em] text-portal-blue">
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
      <section className="mx-auto grid w-full max-w-none gap-8">
        <header className="relative isolate -mx-5 -mt-8 overflow-hidden rounded-none border border-x-0 border-[#5571C9]/70 bg-[#071443] px-6 py-10 shadow-[0_2rem_5rem_rgba(11,27,91,0.28)] sm:-mx-8 sm:-mt-10 sm:px-14 sm:py-12 lg:px-16">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-0 bg-[radial-gradient(circle_at_8%_52%,rgba(91,39,255,0.9)_0%,rgba(62,43,214,0.48)_24%,transparent_48%),radial-gradient(circle_at_75%_48%,rgba(17,171,255,0.62)_0%,rgba(20,101,219,0.24)_25%,transparent_54%),linear-gradient(112deg,#16157F_0%,#0A174D_48%,#0A215D_100%)]"
          />
          <div className="relative z-10 flex min-h-[19rem] flex-col gap-8 sm:min-h-[20rem] sm:flex-row sm:items-center sm:gap-10">
            <div className="flex flex-1 flex-col gap-7 sm:flex-row sm:items-center sm:gap-8">
              <div className="grid size-36 shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#6937FF] via-[#496DFF] to-[#0EE2E7] p-1 shadow-[0_0_2.5rem_rgba(70,116,255,0.48)] sm:size-40">
                <div className="grid size-full place-items-center rounded-full bg-white">
                  <UserRound aria-hidden="true" className="size-20 text-[#1729B5] sm:size-24" strokeWidth={1.7} />
                </div>
              </div>

              <div className="hidden h-36 w-px shrink-0 bg-white/30 sm:block" />
              <div className="h-px w-36 shrink-0 bg-white/30 sm:hidden" />

              <div className="max-w-3xl">
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#20C8FF] sm:text-sm">
                  User Account
                </p>
                <h1 className="mt-4 text-4xl font-semibold tracking-[-0.05em] text-white sm:text-5xl">
                  Your portal profile
                </h1>
                <p className="mt-4 max-w-3xl text-sm leading-7 text-white/80 sm:text-base">
                  Admin-only tools stay hidden unless your user-portal service role
                  grants access.
                </p>
              </div>
            </div>

            <div className="self-end sm:self-start">
              <SignOutForm variant="dark" />
            </div>
          </div>
        </header>

        <div className="grid gap-6 lg:grid-cols-[1.35fr_0.85fr]">
          <ProfilePanel account={account} />

          <section className="relative overflow-hidden rounded-[2rem] border border-[#dce3ef] border-l-4 border-l-[#2389e8] bg-white p-6 shadow-[0_1.5rem_3rem_rgba(20,40,110,0.08)] sm:p-8">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-24 -top-24 size-64 rounded-full bg-[#2389e8]/[0.08] blur-3xl"
            />
            <div className="relative">
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#1685e6]">
                Service Access
              </p>

              <div className="mt-8 flex items-start gap-5">
                <span className="grid size-16 shrink-0 place-items-center rounded-full border-2 border-[#3730f5] bg-[#f7f8ff] text-[#3730f5]">
                  <UserRound aria-hidden="true" className="size-9" strokeWidth={1.7} />
                </span>
                <div>
                  <h2 className="text-3xl font-semibold tracking-[-0.04em] text-portal-ink">
                    Standard user
                  </h2>
                  <p className="mt-4 text-sm leading-7 text-portal-muted">
                    Roles for {account.serviceRoles.service.name}: {getRoleLabel(account.serviceRoles.roles)}.
                  </p>
                </div>
              </div>
            </div>
          </section>
        </div>
      </section>
    </main>
  );
}

export function ProfilePanel({ account }: { account: CurrentAccount }) {
  return (
    <dl className="grid overflow-hidden rounded-[2rem] border border-[#dce3ef] bg-white text-sm shadow-[0_1.5rem_3rem_rgba(20,40,110,0.08)] sm:grid-cols-2">
      <div className="flex min-h-[11rem] items-center gap-5 border-b border-[#dce3ef] p-6 sm:border-r sm:p-8">
        <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-[#f1f3ff]">
          <Image
            alt=""
            aria-hidden="true"
            className="size-9 object-contain"
            height={36}
            src={userIcon}
            style={{
              filter:
                "brightness(0) saturate(100%) invert(21%) sepia(93%) saturate(5524%) hue-rotate(241deg) brightness(84%) contrast(119%)",
            }}
            width={36}
          />
        </span>
        <div className="min-w-0">
          <dt className="text-base font-semibold text-[#1685e6]">Name</dt>
          <dd className="mt-2 break-words text-lg text-[#18206f]">{account.profile.name}</dd>
        </div>
      </div>
      <div className="flex min-h-[11rem] items-center gap-5 border-b border-[#dce3ef] p-6 sm:p-8">
        <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-[#f1f3ff]">
          <Image
            alt=""
            aria-hidden="true"
            className="size-9 object-contain"
            height={36}
            src={emailIcon}
            style={{
              filter:
                "brightness(0) saturate(100%) invert(21%) sepia(93%) saturate(5524%) hue-rotate(241deg) brightness(84%) contrast(119%)",
            }}
            width={36}
          />
        </span>
        <div className="min-w-0">
          <dt className="text-base font-semibold text-[#1685e6]">Email</dt>
          <dd className="mt-2 break-all text-lg text-[#18206f]">{account.profile.email}</dd>
        </div>
      </div>
      <div className="flex min-h-[11rem] items-center border-b border-[#dce3ef] p-6 sm:border-b-0 sm:border-r sm:p-8">
        <div>
          <dt className="text-base font-semibold text-[#1685e6]">Status</dt>
          <dd className="mt-2 text-lg text-[#18206f]">{account.profile.status}</dd>
        </div>
      </div>
      <div className="flex min-h-[11rem] items-center p-6 sm:p-8">
        <div className="min-w-0">
          <dt className="text-base font-semibold text-[#1685e6]">Subject</dt>
          <dd className="mt-2 break-all text-lg text-[#18206f]">{account.profile.subject}</dd>
        </div>
      </div>
    </dl>
  );
}
