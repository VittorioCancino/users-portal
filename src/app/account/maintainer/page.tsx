import Link from "next/link";
import { ArrowRight, UserPlus, UserRoundCog } from "lucide-react";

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
    <main className="min-h-dvh bg-[#151943] px-5 py-8 text-portal-ink sm:px-8 sm:py-10">
      <section className="mx-auto grid w-full max-w-[100rem] overflow-hidden rounded-[2rem] border border-[#5E639B]/70 bg-[#111644] shadow-[0_2rem_5rem_rgba(7,11,49,0.48)] lg:min-h-[calc(100dvh-5rem)] lg:grid-cols-[minmax(20rem,0.72fr)_minmax(0,1.38fr)]">
        <header className="flex min-h-[30rem] flex-col border-b border-[#5E639B]/55 bg-[#111644]/92 p-6 sm:p-8 lg:min-h-0 lg:border-b-0 lg:border-r lg:p-10 xl:p-12">
          <div className="flex justify-end">
            <SignOutForm maintainer />
          </div>

          <div className="flex flex-1 flex-col justify-center py-12 lg:py-10">
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.2em] text-portal-primary sm:text-base">
                Service Maintainer
              </p>
              <h1 className="mt-6 text-4xl font-semibold leading-[1.02] tracking-[-0.045em] text-portal-ink sm:text-5xl">
                Maintainer workspace
              </h1>
              <p className="mt-8 max-w-[30rem] text-sm leading-7 text-portal-muted sm:text-base sm:leading-8">
                Logged in as a user-portal service maintainer. Use this
                bootstrap workspace to create users and assign the first portal
                administrators.
              </p>
            </div>
          </div>

          <p className="inline-flex w-fit shrink-0 rounded-full border border-portal-input-border bg-portal-input px-3 py-1.5 text-xs font-semibold text-portal-muted">
            {context.user.email || context.user.name || context.user.id}
          </p>
        </header>

        <section className="grid content-center gap-5 bg-[#151943] p-5 sm:p-8 lg:min-h-0 lg:w-full lg:grid-rows-2 lg:p-10 xl:p-12">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isAdministratorWorkflow = item.label === "Administrators";

            return (
              <Link
                className={`group relative grid min-h-[18rem] items-center gap-7 overflow-hidden rounded-[1.75rem] border bg-[#0B1534]/95 p-6 shadow-[0_1rem_2.5rem_rgba(7,11,49,0.28)] transition duration-200 hover:-translate-y-1 sm:p-8 md:grid-cols-[8.5rem_minmax(0,1fr)_auto] lg:min-h-0 xl:gap-10 ${
                  isAdministratorWorkflow
                    ? "border-[#7658B8]/70 hover:border-[#A584FF] hover:shadow-[0_1.5rem_3rem_rgba(165,132,255,0.13)]"
                    : "border-[#2386A8]/70 hover:border-portal-primary hover:shadow-[0_1.5rem_3rem_rgba(14,226,231,0.12)]"
                }`}
                href={item.href}
                key={item.href}
              >
                <span
                  aria-hidden="true"
                  className={`absolute inset-y-0 left-0 w-px ${
                    isAdministratorWorkflow ? "bg-[#A584FF]" : "bg-portal-primary"
                  }`}
                />

                <div
                  className={`grid size-[8.5rem] place-items-center rounded-[1.5rem] border bg-[#111A3B] shadow-[inset_0_1px_0_rgba(186,194,216,0.08)] transition group-hover:bg-[#151943] ${
                    isAdministratorWorkflow
                      ? "border-[#A584FF]/75 text-[#A584FF]"
                      : "border-portal-primary/70 text-portal-primary"
                  }`}
                >
                  <Icon aria-hidden="true" className="size-16" strokeWidth={1.65} />
                </div>

                <div className="min-w-0">
                  <p
                    className={`text-xs font-bold uppercase tracking-[0.22em] sm:text-sm ${
                      isAdministratorWorkflow ? "text-[#A584FF]" : "text-portal-primary"
                    }`}
                  >
                    {item.label}
                  </p>
                  <h2 className="mt-4 text-3xl font-semibold tracking-[-0.04em] text-portal-ink sm:text-4xl">
                    {item.title}
                  </h2>
                  <p className="mt-4 max-w-2xl text-sm leading-7 text-portal-muted sm:text-base">
                    {item.description}
                  </p>
                </div>

                <div className="flex items-center border-t border-[#5E639B]/55 pt-6 md:min-h-28 md:border-l md:border-t-0 md:pl-8 md:pt-0 xl:min-w-52">
                  <span
                    className={`inline-flex min-h-16 w-full items-center justify-center gap-4 rounded-2xl border px-6 text-base font-semibold transition ${
                      isAdministratorWorkflow
                        ? "border-[#A584FF] bg-transparent text-[#A584FF] group-hover:bg-[#A584FF] group-hover:text-[#130F39]"
                        : "border-portal-primary bg-portal-primary text-[#130F39] group-hover:bg-portal-primary-focus"
                    }`}
                  >
                    Open workflow
                    <ArrowRight aria-hidden="true" className="size-5" strokeWidth={1.8} />
                  </span>
                </div>
              </Link>
            );
          })}
        </section>
      </section>
    </main>
  );
}
