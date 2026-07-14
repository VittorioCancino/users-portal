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
    <main className="min-h-dvh bg-portal-background bg-[radial-gradient(circle_at_50%_-10%,rgba(57,190,248,0.18),transparent_32rem),radial-gradient(circle_at_50%_110%,rgba(57,190,248,0.22),transparent_34rem),linear-gradient(180deg,#091a30_0%,#020617_56%,#020617_100%)] px-5 py-8 text-portal-ink sm:px-8 sm:py-10">
      <section className="mx-auto grid w-full max-w-6xl gap-4 lg:min-h-[calc(100dvh-4rem)] lg:grid-cols-2">
        <header className="flex min-h-[30rem] flex-col rounded-[2rem] border border-portal-card-border bg-portal-card/90 p-6 shadow-[0_2rem_5rem_rgba(2,6,23,0.32)] backdrop-blur-md sm:p-8 lg:h-full lg:min-h-0 lg:-translate-x-4 lg:p-10 xl:p-12">
          <div className="flex justify-end">
            <SignOutForm maintainer />
          </div>

          <div className="flex flex-1 flex-col justify-center py-10 lg:py-12">
            <div>
              <p className="text-base font-bold uppercase tracking-[0.18em] text-portal-yellow sm:text-lg">
                Service Maintainer
              </p>
              <h1 className="mt-6 max-w-[11ch] text-5xl font-semibold leading-[0.98] tracking-[-0.05em] text-portal-ink sm:text-6xl lg:text-7xl">
                Maintainer workspace
              </h1>
              <p className="mt-8 max-w-xl text-sm leading-7 text-portal-muted sm:text-base">
                Logged in as a user-portal service maintainer. Use this
                bootstrap workspace to create users and assign the first portal
                administrators.
              </p>
            </div>
          </div>

          <p className="inline-flex shrink-0 rounded-full border border-portal-input-border bg-portal-input px-3 py-1.5 text-xs font-semibold text-portal-muted">
            {context.user.email || context.user.name || context.user.id}
          </p>
        </header>

        <section className="grid gap-4 lg:h-full lg:min-h-0 lg:w-[88%] lg:justify-self-center lg:grid-rows-2">
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <Link
                className="group flex min-h-[20rem] flex-col rounded-[2rem] border border-portal-card-border bg-portal-card/90 p-6 shadow-[0_1rem_2.5rem_rgba(2,6,23,0.2)] backdrop-blur-sm transition duration-200 hover:-translate-y-1 hover:border-portal-primary hover:bg-portal-background-highlight hover:shadow-[0_1.5rem_3rem_rgba(57,190,248,0.16)] sm:p-8 md:min-h-[22rem] lg:h-full lg:min-h-0"
                href={item.href}
                key={item.href}
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.22em] text-portal-primary">
                      {item.label}
                    </p>
                    <h2 className="mt-3 text-3xl font-semibold tracking-[-0.04em] text-portal-ink">
                      {item.title}
                    </h2>
                  </div>
                  <span className="grid size-12 place-items-center rounded-2xl bg-portal-input text-portal-primary transition group-hover:bg-portal-primary group-hover:text-portal-background">
                    <Icon aria-hidden="true" className="size-6" strokeWidth={1.8} />
                  </span>
                </div>
                <p className="mt-5 text-sm leading-7 text-portal-muted">
                  {item.description}
                </p>
                <span className="mt-auto pt-6 text-sm font-semibold text-portal-primary transition group-hover:text-portal-ink">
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
