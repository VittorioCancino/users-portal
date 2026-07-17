import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Mail } from "lucide-react";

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
    <main className="min-h-dvh bg-[#050A2A] bg-[radial-gradient(ellipse_at_0%_100%,rgba(105,38,255,0.78)_0%,rgba(74,33,188,0.42)_22%,transparent_48%),radial-gradient(circle_at_72%_52%,rgba(0,128,214,0.28)_0%,rgba(0,77,166,0.14)_22%,transparent_46%),linear-gradient(135deg,#0B0D55_0%,#071440_52%,#030A24_100%)] px-5 py-8 sm:px-8 sm:py-10">
      <section className="mx-auto grid w-full max-w-[100rem] overflow-hidden rounded-[2rem] border border-[#5E639B]/70 shadow-[0_2rem_5rem_rgba(7,11,49,0.48)] lg:min-h-[calc(100dvh-5rem)] lg:grid-cols-[0.78fr_1.22fr]">
        <header className="flex min-h-[34rem] flex-col border-b border-[#5E639B]/55 p-6 sm:p-8 lg:min-h-0 lg:border-b-0 lg:border-r lg:p-10 xl:p-12">
          <div className="flex justify-start">
            <Link
              className="inline-flex items-center gap-3 rounded-2xl border border-[#5E639B] bg-[#111644]/85 px-5 py-3 text-sm font-semibold text-portal-ink transition hover:border-portal-primary hover:text-portal-primary"
              href="/account/maintainer"
            >
              <ArrowLeft aria-hidden="true" className="size-5" strokeWidth={1.8} />
              Back to Maintainer Menu
            </Link>
          </div>

          <div className="flex flex-1 items-center py-14 lg:py-10">
            <div className="w-full max-w-[32rem]">
              <p className="text-sm font-bold uppercase tracking-[0.22em] text-portal-primary sm:text-base">
                Maintainer Users
              </p>
              <h1 className="mt-7 text-5xl font-semibold leading-[1.02] tracking-[-0.05em] text-portal-ink sm:text-6xl">
                Create a user
              </h1>
              <div aria-hidden="true" className="mt-8 h-0.5 w-14 bg-portal-primary" />
              <p className="mt-7 max-w-[30rem] text-base leading-8 text-portal-muted sm:text-lg sm:leading-9">
                Create an active resource-server user account with a password
                and enroll it into the user-portal service with the default user
                role.
              </p>
            </div>
          </div>
        </header>

        <section className="flex min-h-[42rem] flex-col p-6 sm:p-8 lg:min-h-0 lg:p-10 xl:p-12">
          <div className="flex justify-end">
            <SignOutForm />
          </div>

          <div className="flex flex-1 items-center py-8 lg:py-6">
            <div className="grid w-full gap-5 rounded-[1.75rem] border border-[#5E639B]/70 bg-[#0B1534]/88 p-6 shadow-[0_1.5rem_4rem_rgba(7,11,49,0.28)] sm:p-8 xl:p-10">
              {notice ? <NoticeBanner message={notice} tone="success" /> : null}
              {pageError ? <NoticeBanner message={pageError} tone="error" /> : null}

              <form action={createMaintainerUser} className="grid gap-7">
                <label className="grid gap-3">
                  <span className="text-base font-medium text-portal-ink">Full name</span>
                  <div className="relative">
                    <Image
                      alt=""
                      className="pointer-events-none absolute left-4 top-1/2 size-7 -translate-y-1/2"
                      height={28}
                      src="/images/maintainer/create-user-name-icon.png"
                      width={28}
                    />
                    <input
                      autoComplete="name"
                      className="w-full rounded-2xl border border-portal-input-border bg-[#151943]/90 py-4 pl-14 pr-5 text-base text-portal-ink outline-none placeholder:text-portal-placeholder focus:border-portal-primary focus:ring-4 focus:ring-portal-primary-focus/25"
                      name="name"
                      placeholder="Names and surnames"
                      required
                      type="text"
                    />
                  </div>
                </label>
                <label className="grid gap-3">
                  <span className="text-base font-medium text-portal-ink">Email</span>
                  <div className="relative">
                    <Mail
                      aria-hidden="true"
                      className="pointer-events-none absolute left-5 top-1/2 size-5 -translate-y-1/2 text-white"
                      strokeWidth={1.8}
                    />
                    <input
                      autoComplete="email"
                      className="w-full rounded-2xl border border-portal-input-border bg-[#151943]/90 py-4 pl-14 pr-5 text-base text-portal-ink outline-none placeholder:text-portal-placeholder focus:border-portal-primary focus:ring-4 focus:ring-portal-primary-focus/25"
                      name="email"
                      placeholder="name@example.com"
                      required
                      type="email"
                    />
                  </div>
                </label>
                <label className="grid gap-3">
                  <span className="text-base font-medium text-portal-ink">Password</span>
                  <div className="relative">
                    <Image
                      alt=""
                      className="pointer-events-none absolute left-4 top-1/2 size-7 -translate-y-1/2"
                      height={28}
                      src="/images/maintainer/create-user-password-icon.png"
                      width={28}
                    />
                    <input
                      autoComplete="new-password"
                      className="w-full rounded-2xl border border-portal-input-border bg-[#151943]/90 py-4 pl-14 pr-5 text-base text-portal-ink outline-none placeholder:text-portal-placeholder focus:border-portal-primary focus:ring-4 focus:ring-portal-primary-focus/25"
                      minLength={8}
                      name="password"
                      placeholder="8+ characters, number, symbol"
                      required
                      type="password"
                    />
                  </div>
                </label>
                <button
                  className="mt-2 rounded-2xl bg-portal-primary px-5 py-4 text-base font-semibold text-[#130F39] shadow-[0_0.75rem_2rem_rgba(14,226,231,0.18)] transition hover:bg-portal-primary-focus active:translate-y-px"
                  type="submit"
                >
                  Create User
                </button>
              </form>
            </div>
          </div>
        </section>
      </section>
    </main>
  );
}
