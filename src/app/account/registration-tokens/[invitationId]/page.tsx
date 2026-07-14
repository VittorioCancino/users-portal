import Link from "next/link";
import { CheckCircle2, Trash2 } from "lucide-react";

import { AccountError, AdminShell } from "../../account-ui";
import { getAdminAccountContext } from "../../account-context";
import { approveRegistrationToken, revokeRegistrationToken } from "../actions";
import {
  getRegistrationInvitation,
  type RegistrationInvitation,
} from "@/lib/resource-server/registration-invitations";
import {
  getUserPortalClientId,
  ResourceServerRequestError,
} from "@/lib/resource-server/me";

type RegistrationTokenDetailPageProps = {
  params: Promise<{ invitationId: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function firstParam(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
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

function DetailItem({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <dt className="text-sm font-semibold text-portal-ink">{label}</dt>
      <dd className="mt-1 break-words text-sm text-portal-muted">{value}</dd>
    </div>
  );
}

function SummaryPanel({ invitation }: { invitation: RegistrationInvitation }) {
  return (
    <section className="grid gap-4 rounded-[2rem] border border-portal-card-border bg-portal-card p-6 shadow-sm sm:grid-cols-2 sm:p-8 lg:grid-cols-4">
      <DetailItem label="Status" value={<StatusBadge status={invitation.status} />} />
      <DetailItem label="Service" value={`${invitation.service.name} (${invitation.service.clientId})`} />
      <DetailItem label="Created" value={formatDate(invitation.createdAt)} />
      <DetailItem
        label="Created By"
        value={invitation.createdBySubject ?? invitation.createdByClientId ?? "Unknown"}
      />
    </section>
  );
}

function CodePanel({ invitation }: { invitation: RegistrationInvitation }) {
  return (
    <section className="rounded-[2rem] border border-portal-card-border bg-portal-card p-6 shadow-sm sm:p-8">
      <p className="text-xs font-bold uppercase tracking-[0.22em] text-portal-primary">
        Registration Code
      </p>
      <h2 className="mt-3 text-3xl font-semibold tracking-[-0.04em] text-portal-ink">
        Share carefully
      </h2>
      <p className="mt-3 max-w-3xl text-sm leading-7 text-portal-muted">
        This code is hidden by default. Reveal it only when you need to share the
        token with its intended recipient.
      </p>
      <details className="mt-5 rounded-2xl border border-portal-input-border bg-portal-input p-4">
        <summary className="cursor-pointer text-sm font-semibold text-portal-ink">
          Reveal registration code
        </summary>
        <p className="mt-4 rounded-2xl bg-portal-card p-4 font-mono text-lg font-semibold tracking-[0.14em] text-portal-ink">
          {invitation.code}
        </p>
      </details>
    </section>
  );
}

function RegistrationPanel({ invitation }: { invitation: RegistrationInvitation }) {
  const user = invitation.registeredUser;

  return (
    <section className="rounded-[2rem] border border-portal-card-border bg-portal-card p-6 shadow-sm sm:p-8">
      <p className="text-xs font-bold uppercase tracking-[0.22em] text-portal-primary">
        Claim Details
      </p>
      <h2 className="mt-3 text-3xl font-semibold tracking-[-0.04em] text-portal-ink">
        Registration state
      </h2>
      <dl className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <DetailItem label="Registered" value={formatDate(invitation.registeredAt)} />
        <DetailItem label="Approved" value={formatDate(invitation.approvedAt)} />
        <DetailItem label="Laboratory" value={invitation.laboratory?.name ?? "Not assigned"} />
        <DetailItem label="Service Type" value={invitation.service.type} />
      </dl>

      {user ? (
        <div className="mt-6 rounded-2xl border border-portal-input-border bg-portal-input p-5">
          <p className="text-sm font-semibold text-portal-ink">Registered user</p>
          <dl className="mt-4 grid gap-4 sm:grid-cols-2">
            <DetailItem label="Name" value={user.name} />
            <DetailItem label="Email" value={user.email} />
            <DetailItem label="Status" value={user.status} />
            <DetailItem label="Subject" value={user.subject} />
          </dl>
        </div>
      ) : (
        <p className="mt-6 rounded-2xl border border-dashed border-portal-input-border bg-portal-input p-5 text-sm text-portal-muted">
          This token has not been claimed by a user yet.
        </p>
      )}
    </section>
  );
}

function ActionPanel({ invitation }: { invitation: RegistrationInvitation }) {
  const canApprove = invitation.status === "CLAIMED";
  const canDelete = invitation.status === "OPEN";

  return (
    <section className="rounded-[2rem] border border-portal-card-border bg-portal-card p-6 shadow-sm sm:p-8">
      <p className="text-xs font-bold uppercase tracking-[0.22em] text-portal-primary">
        Actions
      </p>
      <h2 className="mt-3 text-3xl font-semibold tracking-[-0.04em] text-portal-ink">
        Next step
      </h2>
      <div className="mt-5 flex flex-col gap-3 sm:flex-row">
        {canApprove ? (
          <form action={approveRegistrationToken}>
            <input name="invitationId" type="hidden" value={invitation.id} />
            <button
              className="inline-flex items-center gap-2 rounded-2xl bg-portal-primary px-5 py-3 text-sm font-semibold text-portal-ink transition hover:bg-portal-primary-focus"
              type="submit"
            >
              <CheckCircle2 aria-hidden="true" className="size-5" strokeWidth={1.8} />
              Approve Registration
            </button>
          </form>
        ) : null}

        {canDelete ? (
          <form action={revokeRegistrationToken}>
            <input name="invitationId" type="hidden" value={invitation.id} />
            <button
              className="inline-flex items-center gap-2 rounded-2xl border border-portal-warning-border bg-portal-card px-5 py-3 text-sm font-semibold text-portal-warning-text transition hover:bg-portal-warning-background"
              type="submit"
            >
              <Trash2 aria-hidden="true" className="size-5" strokeWidth={1.8} />
              Delete Open Token
            </button>
          </form>
        ) : null}

        {!canApprove && !canDelete ? (
          <p className="rounded-2xl bg-portal-input p-4 text-sm leading-7 text-portal-muted">
            No administrator action is available for a token with status {invitation.status}.
          </p>
        ) : null}
      </div>
    </section>
  );
}

function getInvitationErrorMessage(error: unknown): string {
  if (error instanceof ResourceServerRequestError) {
    if (error.status === 403) {
      return "The user-portal Hydra client needs user-registration.invitations.read scope to read registration token details.";
    }

    if (error.status === 404) {
      return "The requested registration token was not found.";
    }

    return error.message;
  }

  return "Unable to load this registration token right now.";
}

export default async function RegistrationTokenDetailPage({
  params,
  searchParams,
}: RegistrationTokenDetailPageProps) {
  const context = await getAdminAccountContext();

  if ("error" in context) {
    return <AccountError message={context.error} />;
  }

  const { invitationId } = await params;
  const query = await searchParams;
  const notice = firstParam(query.notice).trim();
  const pageError = firstParam(query.error).trim();
  const clientId = getUserPortalClientId();
  let invitation: RegistrationInvitation;

  try {
    invitation = await getRegistrationInvitation(
      context.accessToken,
      clientId,
      invitationId,
    );
  } catch (error) {
    console.error("Unable to load registration token detail", error);
    return <AccountError message={getInvitationErrorMessage(error)} />;
  }

  return (
    <AdminShell
      account={context.account}
      description="Inspect a registration token, review claim state, and complete allowed administrator actions."
      title="Registration token detail"
    >
      <div className="grid gap-6">
        <div className="flex justify-start">
          <Link
            className="rounded-2xl border border-portal-card-border bg-portal-card px-4 py-2 text-sm font-semibold text-portal-ink transition hover:border-portal-primary hover:text-portal-primary"
            href="/account/registration-tokens"
          >
            Back to Tokens
          </Link>
        </div>
        {notice ? <NoticeBanner message={notice} tone="success" /> : null}
        {pageError ? <NoticeBanner message={pageError} tone="error" /> : null}
        <SummaryPanel invitation={invitation} />
        <CodePanel invitation={invitation} />
        <RegistrationPanel invitation={invitation} />
        <ActionPanel invitation={invitation} />
      </div>
    </AdminShell>
  );
}
