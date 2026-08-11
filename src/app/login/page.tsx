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
    <main className="relative isolate min-h-dvh overflow-hidden bg-[radial-gradient(ellipse_at_50%_48%,rgba(219,234,254,0.95)_0%,rgba(239,246,255,0.82)_27%,rgba(248,250,252,0.96)_58%,#f8fafc_100%)] px-4 py-5 sm:px-6 sm:py-8 lg:px-10">
      <div className="pointer-events-none absolute -left-44 top-[18%] size-[38rem] rounded-full bg-[#6366f1]/18 blur-3xl" />
      <div className="pointer-events-none absolute left-[34%] top-[30%] size-[34rem] rounded-full bg-[#93c5fd]/24 blur-3xl" />
      <div className="pointer-events-none absolute -right-40 top-[28%] size-[40rem] rounded-full bg-[#22d3ee]/18 blur-3xl" />

      <section className="relative mx-auto grid min-h-[calc(100dvh-2.5rem)] w-full max-w-[1240px] overflow-hidden rounded-[2rem] border border-[#d5e3ff] bg-white/90 shadow-[0_2rem_6rem_rgba(37,99,235,0.14)] backdrop-blur sm:min-h-[calc(100dvh-4rem)] lg:grid-cols-[0.78fr_1.22fr]">
        <div className="relative hidden overflow-hidden bg-[linear-gradient(145deg,#18135f_0%,#1d3d91_52%,#0e7490_100%)] lg:block">
          <div className="absolute -left-24 top-24 size-[25rem] rounded-full bg-[#4f46e5]/45 blur-3xl" />
          <div className="absolute -right-32 bottom-[-4rem] size-[28rem] rounded-full bg-[#22d3ee]/30 blur-3xl" />
          <div className="absolute inset-x-12 top-1/2 h-px bg-white/20" />
          <div className="absolute left-12 top-1/2 size-3 rounded-full bg-[#67e8f9] shadow-[0_0_2rem_#67e8f9]" />
        </div>

        <div className="flex items-center justify-center px-6 py-12 sm:px-12 lg:px-16">
          <div className="w-full max-w-[38rem] text-center">
            <div className="mx-auto grid size-16 place-items-center rounded-[1.35rem] bg-portal-ink text-base font-black tracking-[-0.08em] text-white shadow-[0_0_0_6px_rgba(255,255,255,0.78),0_1rem_2rem_rgba(15,23,42,0.20)]">
              UP
            </div>

            <p className="mt-9 text-xs font-bold uppercase tracking-[0.24em] text-portal-blue">
              User Portal
            </p>
            <h1 className="mt-4 text-4xl font-semibold tracking-[-0.055em] text-portal-ink sm:text-5xl lg:text-[3.4rem]">
              User and admin login
            </h1>
            <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-portal-muted sm:text-base">
              Sign in with your user account to access assigned portal workflows.
              Administrators use this same entry point after the maintainer assigns
              service roles.
            </p>

            <form action={loginAsUser} className="mt-10">
              <button
                className="w-full rounded-2xl bg-portal-ink px-5 py-4 text-sm font-semibold text-white shadow-[0_1rem_2rem_rgba(15,23,42,0.16)] transition hover:-translate-y-0.5 hover:bg-portal-blue active:translate-y-0"
                type="submit"
              >
                Login as user or administrator
              </button>
            </form>

            <div className="mt-6 rounded-2xl border border-portal-line bg-[#f7f9ff] p-4">
              <Link
                className="flex items-center justify-center rounded-xl border border-portal-line bg-white px-5 py-3.5 text-sm font-semibold text-portal-blue transition hover:border-portal-blue hover:text-portal-ink"
                href="/register"
              >
                Register via token code
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
