import Image from "next/image";
import Link from "next/link";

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
      <div className="grid min-h-56 place-items-center rounded-[1.5rem] border border-dashed border-[#5E639B] bg-[#25235B] p-8 text-center text-sm text-[#9497A9]">
        No users match the selected search.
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
    <main className="min-h-dvh bg-[radial-gradient(circle_at_50%_-15%,#4751B1_0%,transparent_34rem),linear-gradient(180deg,#393C92_0%,#1D1A49_56%,#130F39_100%)] px-5 py-8 sm:px-8 sm:py-10">
      <section className="mx-auto grid w-full max-w-[90rem] gap-5 lg:min-h-[calc(100dvh-5rem)] lg:grid-cols-2">
        <aside className="relative isolate flex min-h-[36rem] flex-col overflow-hidden rounded-[2rem] border border-[#555BA3] bg-[#1D1A49] p-6 shadow-[0_2rem_5rem_rgba(14,226,231,0.18)] sm:p-8 lg:min-h-0 lg:p-10">
          <Image
            alt=""
            className="-z-20 object-cover object-center opacity-90"
            fill
            priority
            sizes="(min-width: 1024px) 50vw, 100vw"
            src="/images/maintainer/science-indigo-wallpaper.png"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 z-0 h-40 bg-[linear-gradient(180deg,#1D1A49_0%,#1D1A49_42%,rgba(29,26,73,0)_100%)]"
          />

          <div className="relative z-10 flex w-full items-center justify-between gap-3">
            <Link
              className="rounded-2xl border border-[#5E639B] bg-[#292969] px-4 py-2 text-sm font-semibold text-[#BAC2D8] transition hover:border-[#0EE2E7] hover:text-[#0EE2E7]"
              href="/account/maintainer"
            >
              Back to Maintainer Menu
            </Link>
            <SignOutForm />
          </div>

          <div className="relative z-10 flex flex-1 flex-col">
            <div className="relative mt-auto py-16">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-x-10 inset-y-0 -z-10 bg-[linear-gradient(180deg,rgba(29,26,73,0)_0%,#1D1A49_18%,#1D1A49_82%,rgba(29,26,73,0)_100%)]"
              />
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#0EE2E7]">
                Maintainer Administrators
              </p>
              <h1 className="mt-4 text-4xl font-semibold tracking-[-0.045em] text-[#BAC2D8] sm:text-5xl">
                Make user administrator
              </h1>
              <p className="mt-5 text-sm leading-7 text-[#9497A9] sm:text-base">
                Select an existing active resource-server user and assign the
                admin role for the {clientId} service.
              </p>
            </div>
          </div>
        </aside>

        <section className="grid content-start gap-5 rounded-[2rem] border border-[#555BA3] bg-[#1D1A49]/95 p-6 shadow-[0_2rem_5rem_rgba(14,226,231,0.12)] sm:p-8 lg:min-h-0 lg:p-10">
          {notice ? <NoticeBanner message={notice} tone="success" /> : null}
          {pageError ? <NoticeBanner message={pageError} tone="error" /> : null}

          <form className="grid gap-3 rounded-[1.5rem] border border-[#5E639B] bg-[#25235B] p-4 sm:grid-cols-[1fr_auto]" method="get">
            <label className="grid gap-2 text-sm font-semibold text-[#BAC2D8]">
              Search users
              <input
                className="rounded-2xl border border-[#5E639B] bg-[#1D1A49] px-4 py-3 text-sm font-normal text-[#BAC2D8] outline-none transition placeholder:text-[#535571] focus:border-[#0EE2E7] focus:bg-[#25235B]"
                defaultValue={search}
                name="search"
                placeholder="Name, email, or subject"
                type="search"
              />
            </label>
            <button
              className="rounded-2xl bg-[#0EE2E7] px-5 py-3 text-sm font-semibold text-[#130F39] transition hover:bg-[#3EC3B4] sm:self-end"
              type="submit"
            >
              Search
            </button>
          </form>

          <section className="grid min-h-72 gap-4 rounded-[1.75rem] border border-[#5E639B] bg-[#2D2E73]/70 p-4 sm:p-5">
            <UsersTable clientId={clientId} users={users.items} />
          </section>
        </section>
      </section>
    </main>
  );
}
