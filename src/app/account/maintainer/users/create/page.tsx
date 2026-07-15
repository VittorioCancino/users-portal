import Link from "next/link";

import { AccountError, SignOutForm } from "../../../account-ui";
import { createMaintainerUser } from "../../actions";
import { getMaintainerAccountContext } from "../../maintainer-context";

type CreateUserPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function firstParam(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

function NoticeBanner({ message, tone }: { message: string; tone: "error" | "success" }) {
  const className = tone === "error"
    ? "border border-portal-warning-border bg-portal-warning-background text-portal-warning-text"
    : "border border-portal-input-border bg-portal-background-highlight text-portal-primary";

  return (
    <p className={`rounded-2xl p-4 text-sm leading-7 ${className}`} role="status">
      {message}
    </p>
  );
}

export default async function CreateMaintainerUserPage({
  searchParams,
}: CreateUserPageProps) {
  const context = await getMaintainerAccountContext();

  if ("error" in context) {
    return <AccountError message={context.error} />;
  }

  const params = await searchParams;
  const notice = firstParam(params.notice).trim();
  const pageError = firstParam(params.error).trim();

  return (
    <main className="min-h-dvh px-5 py-8 sm:px-8 sm:py-10">
      <section className="mx-auto grid w-full max-w-4xl gap-8">
        <header className="rounded-[2rem] border border-portal-card-border bg-portal-card p-6 shadow-[0_2rem_5rem_rgba(14,226,231,0.14)] sm:p-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-portal-primary">
                Maintainer Users
              </p>
              <h1 className="mt-4 text-4xl font-semibold tracking-[-0.04em] text-portal-ink sm:text-5xl">
                Create a user
              </h1>
              <p className="mt-4 max-w-3xl text-sm leading-7 text-portal-muted sm:text-base">
                Create an active resource-server user account with a password
                and enroll it into the user-portal service with the default user
                role.
              </p>
            </div>
            <SignOutForm />
          </div>
        </header>

        <section className="grid gap-5 rounded-[2rem] border border-portal-card-border bg-portal-card p-6 shadow-sm sm:p-8">
          <div className="flex justify-start">
            <Link
              className="rounded-2xl border border-portal-card-border bg-portal-card px-4 py-2 text-sm font-semibold text-portal-ink transition hover:border-portal-primary hover:text-portal-primary"
              href="/account/maintainer"
            >
              Back to Maintainer Menu
            </Link>
          </div>

          {notice ? <NoticeBanner message={notice} tone="success" /> : null}
          {pageError ? <NoticeBanner message={pageError} tone="error" /> : null}

          <form action={createMaintainerUser} className="grid gap-5">
            <label className="grid gap-2">
              <span className="text-sm font-medium text-portal-ink">Full name</span>
              <input
                autoComplete="name"
                className="w-full rounded-2xl border border-portal-input-border bg-portal-input px-4 py-3.5 text-portal-ink outline-none placeholder:text-portal-placeholder focus:border-portal-primary focus:ring-4 focus:ring-portal-primary-focus/30"
                name="name"
                placeholder="Names and surnames"
                required
                type="text"
              />
            </label>
            <label className="grid gap-2">
              <span className="text-sm font-medium text-portal-ink">Email</span>
              <input
                autoComplete="email"
                className="w-full rounded-2xl border border-portal-input-border bg-portal-input px-4 py-3.5 text-portal-ink outline-none placeholder:text-portal-placeholder focus:border-portal-primary focus:ring-4 focus:ring-portal-primary-focus/30"
                name="email"
                placeholder="name@example.com"
                required
                type="email"
              />
            </label>
            <label className="grid gap-2">
              <span className="text-sm font-medium text-portal-ink">Password</span>
              <input
                autoComplete="new-password"
                className="w-full rounded-2xl border border-portal-input-border bg-portal-input px-4 py-3.5 text-portal-ink outline-none placeholder:text-portal-placeholder focus:border-portal-primary focus:ring-4 focus:ring-portal-primary-focus/30"
                minLength={8}
                name="password"
                placeholder="8+ characters, number, symbol"
                required
                type="password"
              />
            </label>
            <button
              className="rounded-2xl bg-portal-primary px-5 py-3.5 text-sm font-semibold text-portal-ink transition hover:bg-portal-primary-focus"
              type="submit"
            >
              Create User
            </button>
          </form>
        </section>
      </section>
    </main>
  );
}
