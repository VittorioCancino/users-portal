import Link from "next/link";
import { UserPlus, UserRoundCog } from "lucide-react";

import { AccountError, SignOutForm } from "../account-ui";
import { getMaintainerAccountContext } from "./maintainer-context";

const menuItems = [
  {
    description:
      "Create a normal resource-server user and enroll it into the user-portal service by default.",
    href: "/account/maintainer/users/create",
    icon: UserPlus,
    label: "Users",
    title: "Create a user",
  },
  {
    description:
      "Choose an existing active resource-server user and assign the user-portal admin role.",
    href: "/account/maintainer/administrators/add",
    icon: UserRoundCog,
    label: "Administrators",
    title: "Make user administrator",
  },
];

export default async function MaintainerAccountPage() {
  const context = await getMaintainerAccountContext();

  if ("error" in context) {
    return <AccountError message={context.error} />;
  }

  return (
    <main className="min-h-dvh px-5 py-8 sm:px-8 sm:py-10">
      <section className="mx-auto grid w-full max-w-6xl gap-8">
        <header className="rounded-[2rem] border border-portal-line bg-white p-6 shadow-[0_2rem_5rem_rgba(37,99,235,0.12)] sm:p-8">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-portal-blue">
                Service Maintainer
              </p>
              <h1 className="mt-4 text-4xl font-semibold tracking-[-0.04em] text-portal-ink sm:text-5xl">
                Maintainer workspace
              </h1>
              <p className="mt-4 max-w-3xl text-sm leading-7 text-portal-muted sm:text-base">
                Logged in as a user-portal service maintainer. Use this
                bootstrap workspace to create users and assign the first portal
                administrators.
              </p>
              <p className="mt-4 inline-flex rounded-full border border-portal-line bg-portal-mist px-3 py-1.5 text-xs font-semibold text-portal-muted">
                {context.user.email || context.user.name || context.user.id}
              </p>
            </div>
            <SignOutForm />
          </div>
        </header>

        <section className="grid gap-4 md:grid-cols-2">
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <Link
                className="group flex min-h-[16rem] flex-col rounded-[2rem] border border-portal-line bg-white p-6 shadow-sm transition hover:border-portal-blue hover:shadow-[0_1rem_2.5rem_rgba(37,99,235,0.10)] sm:p-8"
                href={item.href}
                key={item.href}
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.22em] text-portal-blue">
                      {item.label}
                    </p>
                    <h2 className="mt-3 text-3xl font-semibold tracking-[-0.04em] text-portal-ink">
                      {item.title}
                    </h2>
                  </div>
                  <span className="grid size-12 place-items-center rounded-2xl bg-portal-mist text-portal-blue transition group-hover:bg-portal-blue group-hover:text-white">
                    <Icon aria-hidden="true" className="size-6" strokeWidth={1.8} />
                  </span>
                </div>
                <p className="mt-5 text-sm leading-7 text-portal-muted">
                  {item.description}
                </p>
                <span className="mt-auto pt-6 text-sm font-semibold text-portal-blue transition group-hover:text-portal-ink">
                  Open workflow
                </span>
              </Link>
            );
          })}
        </section>
      </section>
    </main>
  );
}
