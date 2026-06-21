import Link from "next/link";
import { Eye } from "lucide-react";

import { ResourceServerRequestError } from "@/lib/resource-server/me";
import {
  listUsers,
  type ResourceUserList,
  type ResourceUserService,
  type ResourceUserSummary,
} from "@/lib/resource-server/users";

import { AccountError, AdminShell } from "../account-ui";
import { getAdminAccountContext } from "../account-context";

type UsersPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function firstParam(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

function parsePositiveInteger(value: string, fallback: number): number {
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

function getServiceLabel(service: ResourceUserService): string {
  const roles = service.roles.length ? service.roles.join(", ") : "no roles";
  return `${service.name} (${roles})`;
}

function buildUsersHref(
  current: Record<string, string>,
  next: Record<string, string | number | undefined>,
): string {
  const params = new URLSearchParams(current);

  for (const [key, value] of Object.entries(next)) {
    if (value === undefined || value === "") {
      params.delete(key);
    } else {
      params.set(key, String(value));
    }
  }

  const query = params.toString();
  return query ? `/account/users?${query}` : "/account/users";
}

function StatusBadge({ status }: { status: string }) {
  const className = {
    ACTIVE: "bg-emerald-50 text-emerald-700",
    DISABLED: "bg-rose-50 text-rose-700",
    PENDING: "bg-amber-50 text-amber-700",
  }[status] ?? "bg-slate-100 text-slate-600";

  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${className}`}>
      {status}
    </span>
  );
}

function DirectoryStats({ users }: { users: ResourceUserList }) {
  return (
    <div className="grid gap-3 sm:grid-cols-3">
      <div className="rounded-[1.25rem] border border-portal-line bg-portal-mist p-4">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-portal-blue">
          Total Users
        </p>
        <p className="mt-3 text-3xl font-semibold tracking-[-0.04em] text-portal-ink">
          {users.pagination.totalItems}
        </p>
      </div>
      <div className="rounded-[1.25rem] border border-portal-line bg-portal-mist p-4">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-portal-blue">
          Current Page
        </p>
        <p className="mt-3 text-3xl font-semibold tracking-[-0.04em] text-portal-ink">
          {users.pagination.page}/{Math.max(users.pagination.totalPages, 1)}
        </p>
      </div>
      <div className="rounded-[1.25rem] border border-portal-line bg-portal-mist p-4">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-portal-blue">
          Rows
        </p>
        <p className="mt-3 text-3xl font-semibold tracking-[-0.04em] text-portal-ink">
          {users.pagination.pageSize}
        </p>
      </div>
    </div>
  );
}

function StatusShortcuts({
  currentQuery,
  status,
}: {
  currentQuery: Record<string, string>;
  status: string;
}) {
  const statuses = [
    { label: "All", value: "" },
    { label: "Active", value: "ACTIVE" },
    { label: "Pending", value: "PENDING" },
    { label: "Disabled", value: "DISABLED" },
  ];

  return (
    <div className="flex flex-wrap gap-2">
      {statuses.map((item) => {
        const active = status === item.value;

        return (
          <Link
            className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
              active
                ? "border-portal-blue bg-portal-blue text-white"
                : "border-portal-line bg-white text-portal-muted hover:border-portal-blue hover:text-portal-blue"
            }`}
            href={buildUsersHref(currentQuery, { page: 1, status: item.value })}
            key={item.label}
          >
            {item.label}
          </Link>
        );
      })}
    </div>
  );
}

function ActiveFilters({
  search,
  serviceKey,
  status,
}: {
  search: string;
  serviceKey: string;
  status: string;
}) {
  const filters = [
    search ? `Search: ${search}` : undefined,
    status ? `Status: ${status}` : undefined,
    serviceKey ? `Service: ${serviceKey}` : undefined,
  ].filter((filter): filter is string => Boolean(filter));

  if (filters.length === 0) {
    return <p className="text-sm text-portal-muted">No filters applied.</p>;
  }

  return (
    <div className="flex flex-wrap items-center gap-2 text-sm">
      <span className="text-portal-muted">Filters:</span>
      {filters.map((filter) => (
        <span
          className="rounded-full border border-portal-line bg-white px-2.5 py-1 text-xs font-semibold text-portal-muted"
          key={filter}
        >
          {filter}
        </span>
      ))}
      <Link className="text-xs font-semibold text-portal-blue hover:text-portal-ink" href="/account/users">
        Clear all
      </Link>
    </div>
  );
}

function ServiceList({ services }: { services: ResourceUserService[] }) {
  if (services.length === 0) {
    return <span className="text-portal-muted">No services</span>;
  }

  return (
    <div className="flex max-w-xl flex-wrap gap-2">
      {services.map((service) => (
        <span
          className="rounded-full border border-portal-line bg-portal-mist px-2.5 py-1 text-xs font-medium text-portal-muted"
          key={service.id}
          title={getServiceLabel(service)}
        >
          {service.name}
          {service.roles.length ? `: ${service.roles.join(", ")}` : ""}
        </span>
      ))}
    </div>
  );
}

function UsersTable({ users }: { users: ResourceUserSummary[] }) {
  if (users.length === 0) {
    return (
      <div className="rounded-[1.5rem] border border-dashed border-portal-line bg-portal-mist p-8 text-center text-sm text-portal-muted">
        No users match the selected filters.
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-[1.5rem] border border-portal-line bg-white">
      <div className="overflow-x-auto">
        <table className="min-w-full border-separate border-spacing-0 text-left text-sm">
          <thead className="bg-portal-mist text-xs uppercase tracking-[0.16em] text-portal-muted">
            <tr>
              <th className="px-5 py-4 font-bold">User</th>
              <th className="px-5 py-4 font-bold">Status</th>
              <th className="px-5 py-4 font-bold">Services and Roles</th>
              <th className="px-5 py-4 text-right font-bold">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-portal-line">
            {users.map((user) => (
              <tr className="align-top" key={user.id}>
                <td className="px-5 py-4">
                  <p className="font-semibold text-portal-ink">{user.name}</p>
                  <p className="mt-1 text-portal-muted">{user.email}</p>
                  <p className="mt-1 break-all text-xs text-portal-muted/80">
                    {user.subject}
                  </p>
                </td>
                <td className="px-5 py-4">
                  <StatusBadge status={user.status} />
                </td>
                <td className="px-5 py-4">
                  <ServiceList services={user.services} />
                </td>
                <td className="px-5 py-4 text-right">
                  <Link
                    aria-label={`View ${user.name}`}
                    className="inline-flex size-10 items-center justify-center rounded-full border border-portal-line bg-white text-portal-blue transition hover:border-portal-blue hover:bg-portal-mist"
                    href={`/account/users/${encodeURIComponent(user.id)}`}
                    title="View user"
                  >
                    <Eye aria-hidden="true" className="size-5" strokeWidth={1.8} />
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function UsersFilters({
  pageSize,
  search,
  serviceKey,
  status,
}: {
  pageSize: number;
  search: string;
  serviceKey: string;
  status: string;
}) {
  return (
    <form className="grid gap-3 rounded-[1.5rem] border border-portal-line bg-portal-mist p-4 md:grid-cols-[1fr_auto_auto_auto]" method="get">
      <input name="page" type="hidden" value="1" />
      <label className="grid gap-2 text-sm font-semibold text-portal-ink">
        Search
        <input
          className="rounded-2xl border border-portal-line bg-white px-4 py-3 text-sm font-normal text-portal-ink outline-none transition focus:border-portal-blue"
          defaultValue={search}
          name="search"
          placeholder="Name, email, or subject"
          type="search"
        />
      </label>
      <label className="grid gap-2 text-sm font-semibold text-portal-ink">
        Status
        <select
          className="rounded-2xl border border-portal-line bg-white px-4 py-3 text-sm font-normal text-portal-ink outline-none transition focus:border-portal-blue"
          defaultValue={status}
          name="status"
        >
          <option value="">All</option>
          <option value="ACTIVE">Active</option>
          <option value="PENDING">Pending</option>
          <option value="DISABLED">Disabled</option>
        </select>
      </label>
      <label className="grid gap-2 text-sm font-semibold text-portal-ink">
        Service
        <input
          className="rounded-2xl border border-portal-line bg-white px-4 py-3 text-sm font-normal text-portal-ink outline-none transition focus:border-portal-blue"
          defaultValue={serviceKey}
          name="serviceKey"
          placeholder="user-portal"
          type="text"
        />
      </label>
      <label className="grid gap-2 text-sm font-semibold text-portal-ink">
        Rows
        <select
          className="rounded-2xl border border-portal-line bg-white px-4 py-3 text-sm font-normal text-portal-ink outline-none transition focus:border-portal-blue"
          defaultValue={String(pageSize)}
          name="pageSize"
        >
          <option value="10">10</option>
          <option value="25">25</option>
          <option value="50">50</option>
        </select>
      </label>
      <div className="flex flex-col gap-2 md:col-span-4 md:flex-row md:justify-end">
        <Link
          className="rounded-2xl border border-portal-line bg-white px-5 py-3 text-center text-sm font-semibold text-portal-ink transition hover:border-portal-blue hover:text-portal-blue"
          href="/account/users"
        >
          Reset
        </Link>
        <button
          className="w-full rounded-2xl bg-portal-ink px-5 py-3 text-sm font-semibold text-white transition hover:bg-portal-blue md:w-auto"
          type="submit"
        >
          Apply Filters
        </button>
      </div>
    </form>
  );
}

function PaginationControls({
  currentQuery,
  users,
}: {
  currentQuery: Record<string, string>;
  users: ResourceUserList;
}) {
  const { page, totalItems, totalPages } = users.pagination;
  const previousHref = buildUsersHref(currentQuery, { page: Math.max(1, page - 1) });
  const nextHref = buildUsersHref(currentQuery, { page: Math.min(totalPages, page + 1) });

  return (
    <div className="flex flex-col gap-3 text-sm text-portal-muted sm:flex-row sm:items-center sm:justify-between">
      <p>
        Showing page {page} of {Math.max(totalPages, 1)} for {totalItems} users.
      </p>
      <div className="flex gap-2">
        <Link
          aria-disabled={page <= 1}
          className={`rounded-2xl border border-portal-line px-4 py-2 font-semibold transition ${
            page <= 1
              ? "pointer-events-none text-portal-muted/40"
              : "text-portal-ink hover:border-portal-blue hover:text-portal-blue"
          }`}
          href={previousHref}
        >
          Previous
        </Link>
        <Link
          aria-disabled={page >= totalPages}
          className={`rounded-2xl border border-portal-line px-4 py-2 font-semibold transition ${
            page >= totalPages
              ? "pointer-events-none text-portal-muted/40"
              : "text-portal-ink hover:border-portal-blue hover:text-portal-blue"
          }`}
          href={nextHref}
        >
          Next
        </Link>
      </div>
    </div>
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

export default async function UsersPage({ searchParams }: UsersPageProps) {
  const context = await getAdminAccountContext();

  if ("error" in context) {
    return <AccountError message={context.error} />;
  }

  const params = await searchParams;
  const page = parsePositiveInteger(firstParam(params.page), 1);
  const pageSize = parsePositiveInteger(firstParam(params.pageSize), 10);
  const search = firstParam(params.search).trim();
  const status = firstParam(params.status).trim();
  const serviceKey = firstParam(params.serviceKey).trim();
  const currentQuery = {
    page: String(page),
    pageSize: String(pageSize),
    ...(search ? { search } : {}),
    ...(status ? { status } : {}),
    ...(serviceKey ? { serviceKey } : {}),
  };

  let users: ResourceUserList;

  try {
    users = await listUsers(context.accessToken, {
      page,
      pageSize,
      search,
      serviceKey,
      status,
    });
  } catch (error) {
    console.error("Unable to load users", error);
    return <AccountError message={getUsersErrorMessage(error)} />;
  }

  return (
    <AdminShell
      account={context.account}
      description="Browse user accounts, filter by service membership, and open a full profile to inspect roles and lab services."
      title="User directory"
    >
      <section className="grid gap-5 rounded-[2rem] border border-portal-line bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-portal-blue">
              Users
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-[-0.04em] text-portal-ink">
              Directory entries
            </h2>
          </div>
          <Link
            className="rounded-2xl border border-portal-line px-4 py-2 text-sm font-semibold text-portal-ink transition hover:border-portal-blue hover:text-portal-blue"
            href="/account"
          >
            Back to Menu
          </Link>
        </div>

        <DirectoryStats users={users} />
        <StatusShortcuts currentQuery={currentQuery} status={status} />
        <UsersFilters
          pageSize={pageSize}
          search={search}
          serviceKey={serviceKey}
          status={status}
        />
        <ActiveFilters search={search} serviceKey={serviceKey} status={status} />
        <UsersTable users={users.items} />
        <PaginationControls currentQuery={currentQuery} users={users} />
      </section>
    </AdminShell>
  );
}
