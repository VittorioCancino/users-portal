import { signIn } from "@/auth";
import { MAINTAINER_ACCOUNT_ACR } from "@/lib/auth/account-type";
import Link from "next/link";

export default function HomePage() {
  async function loginAsMaintainer() {
    "use server";

    await signIn(
      "hydra",
      {
        redirectTo: "/account/maintainer",
      },
      {
        acr_values: MAINTAINER_ACCOUNT_ACR,
      },
    );
  }

  return (
    <main className="grid min-h-dvh place-items-center px-5 py-8 sm:px-8 sm:py-10">
      <section className="w-full max-w-[38rem] rounded-[2rem] border border-portal-card-border bg-portal-card p-6 text-center shadow-[0_2rem_5rem_rgba(14,226,231,0.12)] sm:p-10">
        <div className="mx-auto grid size-14 place-items-center rounded-2xl bg-portal-primary text-sm font-black tracking-[-0.08em] text-portal-ink">
          UP
        </div>

        <p className="mt-8 text-xs font-bold uppercase tracking-[0.24em] text-portal-primary">
          Service Maintainer
        </p>
        <h1 className="mt-4 text-4xl font-semibold tracking-[-0.05em] text-portal-ink sm:text-5xl">
          Maintainer Portal
        </h1>
        <p className="mx-auto mt-5 max-w-md text-sm leading-7 text-portal-muted sm:text-base">
          Use the bootstrap maintainer account to configure this user-portal
          instance, define administrators, and open user workflows when the
          service is ready.
        </p>

        <form action={loginAsMaintainer} className="mt-9">
          <button
            className="w-full rounded-2xl bg-portal-primary px-5 py-3.5 text-sm font-semibold text-portal-ink transition hover:bg-portal-primary-focus"
            type="submit"
          >
            Login as service maintainer
          </button>
        </form>

        <p className="mx-auto mt-5 max-w-md text-xs leading-6 text-portal-muted">
          Maintainer credentials are generated during service bootstrap and are
          scoped to this user-portal service.
        </p>

        <Link
          className="mt-6 inline-flex text-sm font-semibold text-portal-primary transition hover:text-portal-ink"
          href="/login"
        >
          User or administrator login
        </Link>
      </section>
    </main>
  );
}
