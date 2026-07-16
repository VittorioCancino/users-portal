import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Search, UserRoundSearch } from "lucide-react";

import {
  getUserPortalClientId,
  ResourceServerRequestError,
} from "@/lib/resource-server/me";
import {
  listUsers,
  type ResourceUserList,
  type ResourceUserSummary,
} from "@/lib/resource-server/users";

import { AccountError, SignOutForm } from "../../../account-ui";
import { makeUserPortalAdministrator } from "../../actions";
import { getMaintainerAccountContext } from "../../maintainer-context";

type AddAdministratorPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function firstParam(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

function NoticeBanner({ message, tone }: { message: string; tone: "error" | "success" }) {
  const className = tone === "error"
    ? "border border-portal-warning-border bg-portal-warning-background text-portal-warning-text"
    : "border border-[#0EE2E7]/45 bg-[#25235B] text-[#0EE2E7]";

  return (
    <p className={`rounded-2xl p-4 text-sm leading-7 ${className}`} role="status">
      {message}
    </p>
  );
}

function getUsersErrorMessage(error: unknown): string {
  if (error instanceof ResourceServerRequestError) {
    if (error.status === 403) {
      return "The user-portal Hydra client needs users.read scope to list users.";
    }

    return error.message;
  }

  return "Unable to load users right now.";
}

function isUserPortalAdministrator(user: ResourceUserSummary, clientId: string): boolean {
  return user.services.some(
    (service) => service.clientId === clientId && service.roles.includes("admin"),
  );
}

function UsersTable({
  clientId,
  users,
}: {
  clientId: string;
  users: ResourceUserSummary[];
}) {
  if (users.length === 0) {
    return (
      <div className="flex min-h-[27rem] flex-col items-center justify-center px-6 py-12 text-center">
        <div className="grid size-28 place-items-center rounded-full border border-[#5E639B]/60 bg-[#25235B]/75 text-[#0EE2E7] shadow-[inset_0_1px_0_rgba(186,194,216,0.08)]">
          <UserRoundSearch aria-hidden="true" size={54} strokeWidth={1.55} />
        </div>
        <h2 className="mt-6 text-2xl font-semibold tracking-[-0.025em] text-[#BAC2D8] sm:text-3xl">
          No users found
        </h2>
        <p className="mt-3 text-base leading-7 text-[#9497A9]">
          No users match the selected search.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-[1.5rem] border border-[#5E639B] bg-[#1D1A49]">
      <div className="overflow-x-auto">
        <table className="min-w-full border-separate border-spacing-0 text-left text-sm">
          <thead className="bg-[#292969] text-xs uppercase tracking-[0.16em] text-[#9497A9]">
            <tr>
              <th className="px-5 py-4 font-bold">User</th>
              <th className="px-5 py-4 font-bold">Status</th>
              <th className="px-5 py-4 text-right font-bold">Administrator</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#373988]">
            {users.map((user) => {
              const isAdmin = isUserPortalAdministrator(user, clientId);
              const isActive = user.status === "ACTIVE";

              return (
                <tr className="align-top" key={user.id}>
                  <td className="px-5 py-4">
                    <p className="font-semibold text-[#BAC2D8]">{user.name}</p>
                    <p className="mt-1 text-[#9497A9]">{user.email}</p>
                    <p className="mt-1 break-all text-xs text-[#9497A9]/80">
                      {user.subject}
                    </p>
                  </td>
                  <td className="px-5 py-4 text-[#9497A9]">{user.status}</td>
                  <td className="px-5 py-4 text-right">
                    {isAdmin ? (
                      <span className="inline-flex rounded-full bg-[#292969] px-3 py-1.5 text-xs font-semibold text-[#0EE2E7]">
                        Already admin
                      </span>
                    ) : (
                      <form action={makeUserPortalAdministrator}>
                        <input name="userId" type="hidden" value={user.id} />
                        <button
                          className="rounded-2xl bg-[#0EE2E7] px-4 py-2 text-sm font-semibold text-[#130F39] transition hover:bg-[#3EC3B4] disabled:cursor-not-allowed disabled:opacity-50"
                          disabled={!isActive}
                          type="submit"
                        >
                          Make admin
                        </button>
                      </form>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default async function AddAdministratorPage({
  searchParams,
}: AddAdministratorPageProps) {
  const context = await getMaintainerAccountContext();

  if ("error" in context) {
    return <AccountError message={context.error} />;
  }

  const params = await searchParams;
  const search = firstParam(params.search).trim();
  const notice = firstParam(params.notice).trim();
  const pageError = firstParam(params.error).trim();
  const clientId = getUserPortalClientId();
  let users: ResourceUserList;

  try {
    users = await listUsers(context.accessToken, {
      page: 1,
      pageSize: 25,
      search,
      status: "ACTIVE",
    });
  } catch (error) {
    console.error("Unable to load users for maintainer administrator assignment", error);
    return <AccountError message={getUsersErrorMessage(error)} />;
  }

  return (
    <main className="relative isolate min-h-dvh overflow-hidden bg-[#070B31] px-5 py-8 sm:px-8 sm:py-10">
      <Image
        alt=""
        className="z-0 object-cover object-center"
        fill
        priority
        sizes="100vw"
        src="/images/maintainer/maintainer-maker-minimal.png"
        unoptimized
      />

      <section className="relative z-10 mx-auto grid w-full max-w-[90rem] gap-5 lg:min-h-[calc(100dvh-5rem)] lg:grid-cols-2">
        <aside className="relative flex min-h-[36rem] flex-col p-6 sm:p-8 lg:min-h-0 lg:p-10">
          <div className="relative z-10 flex w-full items-center justify-between gap-3">
            <Link
              className="inline-flex items-center gap-3 rounded-2xl border border-[#5E639B] bg-[#171B4D]/90 px-5 py-3 text-sm font-semibold text-[#BAC2D8] transition hover:border-[#0EE2E7] hover:text-[#0EE2E7]"
              href="/account/maintainer"
            >
              <ArrowLeft aria-hidden="true" size={18} strokeWidth={1.8} />
              Back to Maintainer Menu
            </Link>
            <SignOutForm />
          </div>

          <div className="relative z-10 flex flex-1 items-center justify-center">
            <div className="w-full max-w-[34rem] py-14 text-left">
              <div className="flex items-center gap-3 text-[#0EE2E7]">
                <Image
                  alt=""
                  height={28}
                  src="/images/maintainer/maintainer-security.png"
                  width={28}
                />
                <p className="text-sm font-bold uppercase tracking-[0.2em] sm:text-base">
                  Maintainer Administrators
                </p>
              </div>
              <h1 className="mt-8 text-5xl font-semibold leading-[1.02] tracking-[-0.05em] text-[#BAC2D8] sm:text-6xl xl:text-[4.5rem]">
                Make user administrator
              </h1>
              <div aria-hidden="true" className="mt-8 h-0.5 w-14 bg-[#0EE2E7]" />
              <p className="mt-7 max-w-[31rem] text-base leading-8 text-[#9497A9] sm:text-lg sm:leading-9">
                Select an existing active resource-server user and assign the
                admin role for the {clientId} service.
              </p>
            </div>
          </div>
        </aside>

        <section className="grid content-start gap-8 rounded-[2rem] border border-[#555BA3] bg-[#111644]/90 p-6 shadow-[0_2rem_5rem_rgba(14,226,231,0.12)] backdrop-blur-sm sm:p-8 lg:min-h-0 lg:grid-rows-[auto_1fr] lg:p-10">
          {notice ? <NoticeBanner message={notice} tone="success" /> : null}
          {pageError ? <NoticeBanner message={pageError} tone="error" /> : null}

          <form className="grid gap-4" method="get">
            <label className="text-lg font-semibold text-[#BAC2D8] sm:text-xl" htmlFor="administrator-user-search">
              Search users
            </label>
            <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
              <div className="relative">
                <Search
                  aria-hidden="true"
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#9497A9]"
                  size={21}
                  strokeWidth={1.8}
                />
                <input
                  className="w-full rounded-2xl border border-[#5E639B] bg-[#151943]/85 py-4 pl-12 pr-4 text-base font-normal text-[#BAC2D8] outline-none transition placeholder:text-[#535571] focus:border-[#0EE2E7] focus:bg-[#1D1A49]"
                  defaultValue={search}
                  id="administrator-user-search"
                  name="search"
                  placeholder="Name, email, or subject"
                  type="search"
                />
              </div>
              <button
                className="inline-flex items-center justify-center gap-3 rounded-2xl bg-[#0EE2E7] px-7 py-4 text-base font-semibold text-[#130F39] transition hover:bg-[#3EC3B4] active:translate-y-px"
                type="submit"
              >
                Search
                <ArrowRight aria-hidden="true" size={20} strokeWidth={1.8} />
              </button>
            </div>
          </form>

          <section className="grid min-h-[30rem] gap-4 rounded-[1.75rem] border border-[#5E639B]/70 bg-[#151943]/72 p-4 shadow-[inset_0_1px_0_rgba(186,194,216,0.05)] sm:p-5">
            <UsersTable clientId={clientId} users={users.items} />
          </section>
        </section>
      </section>
    </main>
  );
}
