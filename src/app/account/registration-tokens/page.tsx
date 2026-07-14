import Link from "next/link";
import { Clock, Eye, ListChecks, Ticket } from "lucide-react";

import { AccountError, AdminShell } from "../account-ui";
import { getAdminAccountContext } from "../account-context";
import { CreateTokenForm } from "./CreateTokenForm";
import {
  listRegistrationInvitations,
  type RegistrationInvitation,
  type RegistrationInvitationList,
} from "@/lib/resource-server/registration-invitations";
import {
  getUserPortalClientId,
  ResourceServerRequestError,
} from "@/lib/resource-server/me";

type RegistrationTokensPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const tokenStatuses = [
  { label: "All", value: "" },
  { label: "Open", value: "OPEN" },
  { label: "Claimed", value: "CLAIMED" },
  { label: "Approved", value: "APPROVED" },
];

function firstParam(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

function parsePositiveInteger(value: string, fallback: number): number {
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

function normalizeStatus(value: string): string {
  const status = value.trim().toUpperCase();
  return tokenStatuses.some((item) => item.value === status) ? status : "";
}

function normalizeCreatedBy(value: string): string {
  return value.trim().toLowerCase() === "me" ? "me" : "all";
}

function buildTokensHref(
  current: Record<string, string>,
  next: Record<string, string | number | undefined>,
): string {
  const params = new URLSearchParams(current);

  for (const [key, value] of Object.entries(next)) {
    if (value === undefined || value === "" || (key === "createdBy" && value === "all")) {
      params.delete(key);
    } else {
      params.set(key, String(value));
    }
  }

  const query = params.toString();
  return query ? `/account/registration-tokens?${query}` : "/account/registration-tokens";
}

function formatDate(value: string | null): string {
  if (!value) return "Not set";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function StatusBadge({ status }: { status: string }) {
  const className = {
    APPROVED: "border border-portal-input-border bg-portal-background-highlight text-portal-primary",
    CLAIMED: "border border-portal-warning-border bg-portal-warning-background text-portal-warning-text",
    OPEN: "border border-portal-input-border bg-portal-background-highlight text-portal-primary",
  }[status] ?? "bg-portal-input text-portal-muted";

  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${className}`}>
      {status}
    </span>
  );
}

function TokenStats({ invitations }: { invitations: RegistrationInvitationList }) {
  return (
    <div className="grid gap-3 sm:grid-cols-3">
      <div className="rounded-[1.25rem] border border-portal-input-border bg-portal-input p-4">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-portal-primary">
          Total Tokens
        </p>
        <p className="mt-3 text-3xl font-semibold tracking-[-0.04em] text-portal-ink">
          {invitations.pagination.totalItems}
        </p>
      </div>
      <div className="rounded-[1.25rem] border border-portal-input-border bg-portal-input p-4">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-portal-primary">
          Current Page
        </p>
        <p className="mt-3 text-3xl font-semibold tracking-[-0.04em] text-portal-ink">
          {invitations.pagination.page}/{Math.max(invitations.pagination.totalPages, 1)}
        </p>
      </div>
      <div className="rounded-[1.25rem] border border-portal-input-border bg-portal-input p-4">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-portal-primary">
          Rows
        </p>
        <p className="mt-3 text-3xl font-semibold tracking-[-0.04em] text-portal-ink">
          {invitations.pagination.pageSize}
        </p>
      </div>
    </div>
  );
}

function WorkflowShortcuts({
  createdBy,
  currentQuery,
  status,
}: {
  createdBy: string;
  currentQuery: Record<string, string>;
  status: string;
}) {
  const shortcuts = [
    {
      active: !status && createdBy === "all",
      description: "Audit every registration token issued for this portal service.",
      href: buildTokensHref(currentQuery, { createdBy: "all", page: 1, status: "" }),
      icon: Ticket,
      title: "All Registration Tokens",
    },
    {
      active: status === "CLAIMED",
      description: "Review claimed tokens waiting for administrator approval.",
      href: buildTokensHref(currentQuery, { page: 1, status: "CLAIMED" }),
      icon: ListChecks,
      title: "Pending Registrations",
    },
    {
      active: createdBy === "me",
      description: "Focus on tokens created by your administrator account.",
      href: buildTokensHref(currentQuery, { createdBy: "me", page: 1 }),
      icon: Clock,
      title: "My Tokens",
    },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-3">
      {shortcuts.map((shortcut) => {
        const Icon = shortcut.icon;

        return (
          <Link
            className={`rounded-[1.5rem] border p-5 transition ${
              shortcut.active
                ? "border-portal-primary bg-portal-background-highlight"
                : "border-portal-input-border bg-portal-input hover:border-portal-primary"
            }`}
            href={shortcut.href}
            key={shortcut.title}
          >
            <div className="flex items-start gap-3">
              <span className="grid size-10 place-items-center rounded-full bg-portal-card text-portal-primary">
                <Icon aria-hidden="true" className="size-5" strokeWidth={1.8} />
              </span>
              <div>
                <h3 className="text-lg font-semibold tracking-[-0.03em] text-portal-ink">
                  {shortcut.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-portal-muted">
                  {shortcut.description}
                </p>
              </div>
            </div>
          </Link>
        );
      })}
    </div>
  );
}

function TokenFilters({
  createdBy,
  pageSize,
  status,
}: {
  createdBy: string;
  pageSize: number;
  status: string;
}) {
  return (
    <form className="grid gap-3 rounded-[1.5rem] border border-portal-input-border bg-portal-input p-4 md:grid-cols-[1fr_1fr_1fr_auto]" method="get">
      <input name="page" type="hidden" value="1" />
      <label className="grid gap-2 text-sm font-semibold text-portal-ink">
        Status
        <select
          className="rounded-2xl border border-portal-input-border bg-portal-input px-4 py-3 text-sm font-normal text-portal-ink outline-none transition focus:border-portal-primary focus:bg-portal-input-active"
          defaultValue={status}
          name="status"
        >
          {tokenStatuses.map((item) => (
            <option key={item.label} value={item.value}>{item.label}</option>
          ))}
        </select>
      </label>
      <label className="grid gap-2 text-sm font-semibold text-portal-ink">
        Created By
        <select
          className="rounded-2xl border border-portal-input-border bg-portal-input px-4 py-3 text-sm font-normal text-portal-ink outline-none transition focus:border-portal-primary focus:bg-portal-input-active"
          defaultValue={createdBy}
          name="createdBy"
        >
          <option value="all">All administrators</option>
          <option value="me">Me</option>
        </select>
      </label>
      <label className="grid gap-2 text-sm font-semibold text-portal-ink">
        Rows
        <select
          className="rounded-2xl border border-portal-input-border bg-portal-input px-4 py-3 text-sm font-normal text-portal-ink outline-none transition focus:border-portal-primary focus:bg-portal-input-active"
          defaultValue={String(pageSize)}
          name="pageSize"
        >
          <option value="10">10</option>
          <option value="25">25</option>
          <option value="50">50</option>
        </select>
      </label>
      <div className="flex flex-col gap-2 md:self-end">
        <button
          className="rounded-2xl bg-portal-primary px-5 py-3 text-sm font-semibold text-portal-ink transition hover:bg-portal-primary-focus"
          type="submit"
        >
          Apply Filters
        </button>
      </div>
      <div className="md:col-span-4">
        <Link
          className="inline-flex rounded-2xl border border-portal-card-border bg-portal-card px-5 py-3 text-sm font-semibold text-portal-ink transition hover:border-portal-primary hover:text-portal-primary"
          href="/account/registration-tokens"
        >
          Reset Filters
        </Link>
      </div>
    </form>
  );
}

function ActiveFilters({ createdBy, status }: { createdBy: string; status: string }) {
  const filters = [
    status ? `Status: ${status}` : undefined,
    createdBy === "me" ? "Created by: me" : undefined,
  ].filter((filter): filter is string => Boolean(filter));

  if (filters.length === 0) {
    return <p className="text-sm text-portal-muted">No filters applied.</p>;
  }

  return (
    <div className="flex flex-wrap items-center gap-2 text-sm">
      <span className="text-portal-muted">Filters:</span>
      {filters.map((filter) => (
        <span
          className="rounded-full border border-portal-card-border bg-portal-card px-2.5 py-1 text-xs font-semibold text-portal-muted"
          key={filter}
        >
          {filter}
        </span>
      ))}
      <Link
        className="text-xs font-semibold text-portal-primary hover:text-portal-ink"
        href="/account/registration-tokens"
      >
        Clear all
      </Link>
    </div>
  );
}

function TokensTable({ invitations }: { invitations: RegistrationInvitation[] }) {
  if (invitations.length === 0) {
    return (
      <div className="rounded-[1.5rem] border border-dashed border-portal-input-border bg-portal-input p-8 text-center text-sm text-portal-muted">
        No registration tokens match the selected filters.
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-[1.5rem] border border-portal-card-border bg-portal-card">
      <div className="overflow-x-auto">
        <table className="min-w-full border-separate border-spacing-0 text-left text-sm">
          <thead className="bg-portal-input text-xs uppercase tracking-[0.16em] text-portal-muted">
            <tr>
              <th className="px-5 py-4 font-bold">Token</th>
              <th className="px-5 py-4 font-bold">Status</th>
              <th className="px-5 py-4 font-bold">Registration</th>
              <th className="px-5 py-4 font-bold">Timeline</th>
              <th className="px-5 py-4 text-right font-bold">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-portal-card-border">
            {invitations.map((invitation) => (
              <tr className="align-top" key={invitation.id}>
                <td className="px-5 py-4">
                  <p className="font-mono text-sm font-semibold tracking-[0.12em] text-portal-ink">
                    ********
                  </p>
                  <p className="mt-1 break-all text-xs text-portal-muted/80">
                    {invitation.id}
                  </p>
                  <p className="mt-2 text-xs text-portal-muted">
                    Created by {invitation.createdBySubject ?? invitation.createdByClientId ?? "unknown"}
                  </p>
                </td>
                <td className="px-5 py-4">
                  <StatusBadge status={invitation.status} />
                </td>
                <td className="px-5 py-4">
                  {invitation.registeredUser ? (
                    <div>
                      <p className="font-semibold text-portal-ink">
                        {invitation.registeredUser.name}
                      </p>
                      <p className="mt-1 text-portal-muted">
                        {invitation.registeredUser.email}
                      </p>
                    </div>
                  ) : (
                    <span className="text-portal-muted">Not claimed</span>
                  )}
                </td>
                <td className="px-5 py-4 text-portal-muted">
                  <p>Created: {formatDate(invitation.createdAt)}</p>
                  <p className="mt-1">Registered: {formatDate(invitation.registeredAt)}</p>
                  <p className="mt-1">Approved: {formatDate(invitation.approvedAt)}</p>
                </td>
                <td className="px-5 py-4 text-right">
                  <Link
                    aria-label="View registration token"
                    className="inline-flex size-10 items-center justify-center rounded-full border border-portal-card-border bg-portal-card text-portal-primary transition hover:border-portal-primary hover:bg-portal-input"
                    href={`/account/registration-tokens/${encodeURIComponent(invitation.id)}`}
                    title="View token"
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

function PaginationControls({
  currentQuery,
  invitations,
}: {
  currentQuery: Record<string, string>;
  invitations: RegistrationInvitationList;
}) {
  const { page, totalItems, totalPages } = invitations.pagination;
  const lastPage = Math.max(totalPages, 1);
  const previousHref = buildTokensHref(currentQuery, { page: Math.max(1, page - 1) });
  const nextHref = buildTokensHref(currentQuery, { page: Math.min(lastPage, page + 1) });

  return (
    <div className="flex flex-col gap-3 text-sm text-portal-muted sm:flex-row sm:items-center sm:justify-between">
      <p>
        Showing page {page} of {lastPage} for {totalItems} registration tokens.
      </p>
      <div className="flex gap-2">
        <Link
          aria-disabled={page <= 1}
          className={`rounded-2xl border border-portal-card-border px-4 py-2 font-semibold transition ${
            page <= 1
              ? "pointer-events-none text-portal-muted/40"
              : "text-portal-ink hover:border-portal-primary hover:text-portal-primary"
          }`}
          href={previousHref}
        >
          Previous
        </Link>
        <Link
          aria-disabled={page >= lastPage}
          className={`rounded-2xl border border-portal-card-border px-4 py-2 font-semibold transition ${
            page >= lastPage
              ? "pointer-events-none text-portal-muted/40"
              : "text-portal-ink hover:border-portal-primary hover:text-portal-primary"
          }`}
          href={nextHref}
        >
          Next
        </Link>
      </div>
    </div>
  );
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

function getInvitationsErrorMessage(error: unknown): string {
  if (error instanceof ResourceServerRequestError) {
    if (error.status === 403) {
      return "The user-portal Hydra client needs user-registration.invitations.read scope to list registration tokens.";
    }

    return error.message;
  }

  return "Unable to load registration tokens right now.";
}

export default async function RegistrationTokensPage({
  searchParams,
}: RegistrationTokensPageProps) {
  const context = await getAdminAccountContext();

  if ("error" in context) {
    return <AccountError message={context.error} />;
  }

  const params = await searchParams;
  const page = parsePositiveInteger(firstParam(params.page), 1);
  const pageSize = parsePositiveInteger(firstParam(params.pageSize), 10);
  const status = normalizeStatus(firstParam(params.status));
  const createdBy = normalizeCreatedBy(firstParam(params.createdBy));
  const notice = firstParam(params.notice).trim();
  const pageError = firstParam(params.error).trim();
  const currentQuery = {
    page: String(page),
    pageSize: String(pageSize),
    ...(status ? { status } : {}),
    ...(createdBy === "me" ? { createdBy } : {}),
  };
  const clientId = getUserPortalClientId();
  let invitations: RegistrationInvitationList;

  try {
    invitations = await listRegistrationInvitations(context.accessToken, clientId, {
      createdBy,
      page,
      pageSize,
      status,
    });
  } catch (error) {
    console.error("Unable to load registration tokens", error);
    return <AccountError message={getInvitationsErrorMessage(error)} />;
  }

  return (
    <AdminShell
      account={context.account}
      description="Manage the token-based registration workflow from token creation through user activation."
      title="Registration tokens"
    >
      <div className="grid gap-6">
        <CreateTokenForm />

        <section className="grid gap-5 rounded-[2rem] border border-portal-card-border bg-portal-card p-6 shadow-sm sm:p-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-portal-primary">
                {clientId} Tokens
              </p>
              <h2 className="mt-3 text-3xl font-semibold tracking-[-0.04em] text-portal-ink">
                Registration workflow
              </h2>
            </div>
            <Link
              className="rounded-2xl border border-portal-card-border px-4 py-2 text-sm font-semibold text-portal-ink transition hover:border-portal-primary hover:text-portal-primary"
              href="/account"
            >
              Back to Menu
            </Link>
          </div>

          {notice ? <NoticeBanner message={notice} tone="success" /> : null}
          {pageError ? <NoticeBanner message={pageError} tone="error" /> : null}

          <TokenStats invitations={invitations} />
          <WorkflowShortcuts
            createdBy={createdBy}
            currentQuery={currentQuery}
            status={status}
          />
          <TokenFilters createdBy={createdBy} pageSize={pageSize} status={status} />
          <ActiveFilters createdBy={createdBy} status={status} />
          <TokensTable invitations={invitations.items} />
          <PaginationControls currentQuery={currentQuery} invitations={invitations} />
        </section>
      </div>
    </AdminShell>
  );
}
