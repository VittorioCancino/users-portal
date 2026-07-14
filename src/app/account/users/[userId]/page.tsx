import Link from "next/link";

import { ResourceServerRequestError } from "@/lib/resource-server/me";
import {
  getUserDetail,
  type ResourceUserDetail,
  type ResourceUserService,
} from "@/lib/resource-server/users";

import { AccountError, AdminShell } from "../../account-ui";
import { getAdminAccountContext } from "../../account-context";

type UserDetailPageProps = {
  params: Promise<{ userId: string }>;
};

function StatusBadge({ status }: { status: string }) {
  const className = {
    ACTIVE: "border border-portal-input-border bg-portal-background-highlight text-portal-primary",
    DISABLED: "border border-portal-warning-border bg-portal-warning-background text-portal-warning-text",
    PENDING: "border border-portal-warning-border bg-portal-warning-background text-portal-warning-text",
  }[status] ?? "bg-portal-input text-portal-muted";

  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${className}`}>
      {status}
    </span>
  );
}

function RoleTags({ roles }: { roles: string[] }) {
  if (roles.length === 0) {
    return <span className="text-sm text-portal-muted">No roles assigned</span>;
  }

  return (
    <div className="flex flex-wrap gap-2">
      {roles.map((role) => (
        <span
          className="rounded-full border border-portal-input-border bg-portal-input px-2.5 py-1 text-xs font-semibold text-portal-muted"
          key={role}
        >
          {role}
        </span>
      ))}
    </div>
  );
}

function UserSummaryPanel({ user }: { user: ResourceUserDetail }) {
  return (
    <section className="grid gap-4 rounded-[2rem] border border-portal-card-border bg-portal-card p-6 shadow-sm sm:grid-cols-2 sm:p-8 lg:grid-cols-4">
      <div>
        <p className="text-sm font-semibold text-portal-ink">Name</p>
        <p className="mt-1 text-sm text-portal-muted">{user.name}</p>
      </div>
      <div>
        <p className="text-sm font-semibold text-portal-ink">Email</p>
        <p className="mt-1 break-all text-sm text-portal-muted">{user.email}</p>
      </div>
      <div>
        <p className="text-sm font-semibold text-portal-ink">Status</p>
        <p className="mt-1"><StatusBadge status={user.status} /></p>
      </div>
      <div>
        <p className="text-sm font-semibold text-portal-ink">Subject</p>
        <p className="mt-1 break-all text-sm text-portal-muted">{user.subject}</p>
      </div>
    </section>
  );
}

function LaboratoryPanel({ service }: { service: ResourceUserService }) {
  const lab = service.laboratory;

  if (!lab) return null;

  return (
    <div className="mt-4 rounded-2xl border border-portal-input-border bg-portal-input p-4 text-sm">
      <p className="font-semibold text-portal-ink">Laboratory</p>
      <dl className="mt-3 grid gap-3 sm:grid-cols-2">
        <div>
          <dt className="text-portal-muted">Name</dt>
          <dd className="font-medium text-portal-ink">{lab.name}</dd>
        </div>
        <div>
          <dt className="text-portal-muted">Code</dt>
          <dd className="font-medium text-portal-ink">{lab.code}</dd>
        </div>
        {lab.location ? (
          <div>
            <dt className="text-portal-muted">Location</dt>
            <dd className="font-medium text-portal-ink">{lab.location}</dd>
          </div>
        ) : null}
        {lab.timezone ? (
          <div>
            <dt className="text-portal-muted">Timezone</dt>
            <dd className="font-medium text-portal-ink">{lab.timezone}</dd>
          </div>
        ) : null}
        {typeof lab.isActive === "boolean" ? (
          <div>
            <dt className="text-portal-muted">Lab State</dt>
            <dd className="font-medium text-portal-ink">
              {lab.isActive ? "Active" : "Inactive"}
            </dd>
          </div>
        ) : null}
      </dl>
    </div>
  );
}

function ServicesPanel({ services }: { services: ResourceUserService[] }) {
  if (services.length === 0) {
    return (
      <section className="rounded-[2rem] border border-dashed border-portal-input-border bg-portal-input p-8 text-center text-sm text-portal-muted">
        This user has no service memberships.
      </section>
    );
  }

  return (
    <section className="grid gap-4 md:grid-cols-2">
      {services.map((service) => (
        <article
          className="rounded-[2rem] border border-portal-card-border bg-portal-card p-6 shadow-sm"
          key={service.id}
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-portal-primary">
                {service.type}
              </p>
              <h3 className="mt-2 text-2xl font-semibold tracking-[-0.04em] text-portal-ink">
                {service.name}
              </h3>
              <p className="mt-1 text-sm text-portal-muted">{service.clientId}</p>
            </div>
            <RoleTags roles={service.roles} />
          </div>
          <LaboratoryPanel service={service} />
        </article>
      ))}
    </section>
  );
}

function getUserDetailErrorMessage(error: unknown): string {
  if (error instanceof ResourceServerRequestError) {
    if (error.status === 403) {
      return "The user-portal Hydra client needs users.read scope to read user details.";
    }

    if (error.status === 404) {
      return "The requested user was not found.";
    }

    return error.message;
  }

  return "Unable to load this user right now.";
}

export default async function UserDetailPage({ params }: UserDetailPageProps) {
  const context = await getAdminAccountContext();

  if ("error" in context) {
    return <AccountError message={context.error} />;
  }

  const { userId } = await params;
  let user: ResourceUserDetail;

  try {
    user = await getUserDetail(context.accessToken, userId);
  } catch (error) {
    console.error("Unable to load user detail", error);
    return <AccountError message={getUserDetailErrorMessage(error)} />;
  }

  return (
    <AdminShell
      account={context.account}
      description="Inspect the selected user's profile, service memberships, roles, and associated lab services."
      title="User detail"
    >
      <div className="grid gap-6">
        <div className="flex justify-start">
          <Link
            className="rounded-2xl border border-portal-card-border bg-portal-card px-4 py-2 text-sm font-semibold text-portal-ink transition hover:border-portal-primary hover:text-portal-primary"
            href="/account/users"
          >
            Back to Users
          </Link>
        </div>
        <UserSummaryPanel user={user} />
        <ServicesPanel services={user.services} />
      </div>
    </AdminShell>
  );
}
