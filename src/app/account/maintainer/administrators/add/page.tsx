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
    : "border border-portal-input-border bg-portal-background-highlight text-portal-primary";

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
      <div className="rounded-[1.5rem] border border-dashed border-portal-input-border bg-portal-input p-8 text-center text-sm text-portal-muted">
        No users match the selected search.
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-[1.5rem] border border-portal-card-border bg-portal-card">
      <div className="overflow-x-auto">
        <table className="min-w-full border-separate border-spacing-0 text-left text-sm">
          <thead className="bg-portal-input text-xs uppercase tracking-[0.16em] text-portal-muted">
            <tr>
              <th className="px-5 py-4 font-bold">User</th>
              <th className="px-5 py-4 font-bold">Status</th>
              <th className="px-5 py-4 text-right font-bold">Administrator</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-portal-card-border">
            {users.map((user) => {
              const isAdmin = isUserPortalAdministrator(user, clientId);
              const isActive = user.status === "ACTIVE";

              return (
                <tr className="align-top" key={user.id}>
                  <td className="px-5 py-4">
                    <p className="font-semibold text-portal-ink">{user.name}</p>
                    <p className="mt-1 text-portal-muted">{user.email}</p>
                    <p className="mt-1 break-all text-xs text-portal-muted/80">
                      {user.subject}
                    </p>
                  </td>
                  <td className="px-5 py-4 text-portal-muted">{user.status}</td>
                  <td className="px-5 py-4 text-right">
                    {isAdmin ? (
                      <span className="inline-flex rounded-full bg-portal-background-highlight px-3 py-1.5 text-xs font-semibold text-portal-primary">
                        Already admin
                      </span>
                    ) : (
                      <form action={makeUserPortalAdministrator}>
                        <input name="userId" type="hidden" value={user.id} />
                        <button
                          className="rounded-2xl bg-portal-primary px-4 py-2 text-sm font-semibold text-portal-ink transition hover:bg-portal-primary-focus disabled:cursor-not-allowed disabled:opacity-50"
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
    <main className="min-h-dvh px-5 py-8 sm:px-8 sm:py-10">
      <section className="mx-auto grid w-full max-w-6xl gap-8">
        <header className="rounded-[2rem] border border-portal-card-border bg-portal-card p-6 shadow-[0_2rem_5rem_rgba(57,190,248,0.12)] sm:p-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-portal-primary">
                Maintainer Administrators
              </p>
              <h1 className="mt-4 text-4xl font-semibold tracking-[-0.04em] text-portal-ink sm:text-5xl">
                Make user administrator
              </h1>
              <p className="mt-4 max-w-3xl text-sm leading-7 text-portal-muted sm:text-base">
                Select an existing active resource-server user and assign the
                admin role for the {clientId} service.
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

          <form className="grid gap-3 rounded-[1.5rem] border border-portal-input-border bg-portal-input p-4 sm:grid-cols-[1fr_auto]" method="get">
            <label className="grid gap-2 text-sm font-semibold text-portal-ink">
              Search users
              <input
                className="rounded-2xl border border-portal-input-border bg-portal-input px-4 py-3 text-sm font-normal text-portal-ink outline-none transition focus:border-portal-primary focus:bg-portal-input-active"
                defaultValue={search}
                name="search"
                placeholder="Name, email, or subject"
                type="search"
              />
            </label>
            <button
              className="rounded-2xl bg-portal-primary px-5 py-3 text-sm font-semibold text-portal-ink transition hover:bg-portal-primary-focus sm:self-end"
              type="submit"
            >
              Search
            </button>
          </form>

          <UsersTable clientId={clientId} users={users.items} />
        </section>
      </section>
    </main>
  );
}
