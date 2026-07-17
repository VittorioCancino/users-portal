import Link from "next/link";
import { Layers3, ShieldCheck } from "lucide-react";

import { AccountError, AdminShell } from "../account-ui";
import { getAdminAccountContext } from "../account-context";

export default async function ServicesRolesPage() {
  const context = await getAdminAccountContext();

  if ("error" in context) {
    return <AccountError message={context.error} />;
  }

  return (
    <AdminShell
      account={context.account}
      description="Review the service boundaries and role model that power user-portal access decisions."
      title="Services & roles"
    >
      <section className="grid gap-5 rounded-[2rem] border border-portal-card-border bg-portal-card p-6 shadow-sm sm:p-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-portal-primary">
              Access Model
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-[-0.04em] text-portal-ink">
              Planned service access view
            </h2>
          </div>
          <Link
            className="rounded-2xl border border-portal-card-border px-4 py-2 text-sm font-semibold text-portal-ink transition hover:border-portal-primary hover:text-portal-primary"
            href="/account"
          >
            Back to Menu
          </Link>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <article className="rounded-[1.5rem] border border-portal-input-border bg-portal-input p-5">
            <span className="grid size-10 place-items-center rounded-full bg-portal-card text-portal-primary">
              <Layers3 aria-hidden="true" className="size-5" strokeWidth={1.8} />
            </span>
            <h3 className="mt-4 text-xl font-semibold tracking-[-0.03em] text-portal-ink">
              Services
            </h3>
            <p className="mt-2 text-sm leading-7 text-portal-muted">
              Show applications and lab services that can be managed through the portal.
            </p>
          </article>
          <article className="rounded-[1.5rem] border border-portal-input-border bg-portal-input p-5">
            <span className="grid size-10 place-items-center rounded-full bg-portal-card text-portal-primary">
              <ShieldCheck aria-hidden="true" className="size-5" strokeWidth={1.8} />
            </span>
            <h3 className="mt-4 text-xl font-semibold tracking-[-0.03em] text-portal-ink">
              Roles
            </h3>
            <p className="mt-2 text-sm leading-7 text-portal-muted">
              Display available roles per service and how those roles affect portal actions.
            </p>
          </article>
        </div>
      </section>
    </AdminShell>
  );
}
