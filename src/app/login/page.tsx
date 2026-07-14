import { signIn } from "@/auth";
import { USER_ACCOUNT_ACR } from "@/lib/auth/account-type";
import Link from "next/link";

export default function LoginPage() {
  async function loginAsUser() {
    "use server";

    await signIn(
      "hydra",
      {
        redirectTo: "/account",
      },
      {
        acr_values: USER_ACCOUNT_ACR,
      },
    );
  }

  return (
    <main className="grid min-h-dvh place-items-center px-5 py-8 sm:px-8 sm:py-10">
      <section className="w-full max-w-[38rem] rounded-[2rem] border border-portal-line bg-white p-6 text-center shadow-[0_2rem_5rem_rgba(37,99,235,0.10)] sm:p-10">
        <div className="mx-auto grid size-14 place-items-center rounded-2xl bg-portal-ink text-sm font-black tracking-[-0.08em] text-white">
          UP
        </div>

        <p className="mt-8 text-xs font-bold uppercase tracking-[0.24em] text-portal-blue">
          User Portal
        </p>
        <h1 className="mt-4 text-4xl font-semibold tracking-[-0.05em] text-portal-ink sm:text-5xl">
          User and admin login
        </h1>
        <p className="mx-auto mt-5 max-w-md text-sm leading-7 text-portal-muted sm:text-base">
          Sign in with your user account to access assigned portal workflows.
          Administrators use this same entry point after the maintainer assigns
          service roles.
        </p>

        <form action={loginAsUser} className="mt-9">
          <button
            className="w-full rounded-2xl bg-portal-ink px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-portal-blue"
            type="submit"
          >
            Login as user or administrator
          </button>
        </form>

        <div className="mt-6 rounded-2xl border border-portal-line bg-portal-mist p-4">
          <Link
            className="flex items-center justify-center rounded-2xl border border-portal-line bg-white px-5 py-3 text-sm font-semibold text-portal-blue transition hover:border-portal-blue hover:text-portal-ink"
            href="/register"
          >
            Register via token code
          </Link>
        </div>
      </section>
    </main>
  );
}
