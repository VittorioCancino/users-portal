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
    <main className="relative isolate min-h-dvh overflow-hidden bg-white bg-[url('/backgrounds/login-ambient.png')] bg-cover bg-center bg-no-repeat px-4 py-5 sm:px-6 sm:py-8 lg:px-10">

      <section className="relative mx-auto flex min-h-[calc(100dvh-2.5rem)] w-full max-w-[1180px] items-center justify-center px-6 py-12 sm:min-h-[calc(100dvh-4rem)] sm:px-10 lg:px-16">
        <div className="relative -translate-y-10 w-full max-w-[960px]">
          <div className="text-center">
            <p className="mt-0 text-xs font-bold uppercase tracking-[0.24em] text-portal-blue">
              User Portal
            </p>
            <h1 className="mt-4 text-4xl font-semibold tracking-[-0.055em] text-portal-ink sm:text-5xl lg:text-[4.5rem]">
              User and admin login
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-portal-muted sm:text-base">
              Sign in with your user account to access assigned portal workflows.
              Administrators use this same entry point after the maintainer assigns
              service roles.
            </p>
          </div>

          <div className="mt-12 grid gap-5 md:grid-cols-2">
            <form
              action={loginAsUser}
              className="flex min-h-[15rem] flex-col rounded-[1.5rem] bg-[radial-gradient(circle_at_100%_0%,rgba(49,46,129,0.9),transparent_48%),linear-gradient(145deg,#111d55_0%,#182b83_52%,#123d78_100%)] p-6 text-left shadow-[0_1.5rem_3rem_rgba(30,64,175,0.22),0_0_2.5rem_rgba(79,70,229,0.28)] sm:p-8"
            >
              <span
                aria-hidden="true"
                className="grid size-14 place-items-center rounded-full bg-[#1c357d] ring-1 ring-white/10"
              >
                <span className="block size-7 bg-[#22d3ee] [mask-image:url('/icons/login-user.png')] [mask-position:center] [mask-repeat:no-repeat] [mask-size:contain]" />
              </span>
              <button
                className="mt-auto flex w-full items-center justify-between rounded-xl border border-white/15 bg-[#0b1743]/70 px-5 py-4 text-left text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:border-[#67e8f9]/60 hover:bg-[#102264] active:translate-y-0"
                type="submit"
              >
                Login as user or administrator
                <span aria-hidden="true" className="text-2xl font-light text-[#67e8f9]">
                  →
                </span>
              </button>
            </form>

            <div className="flex min-h-[15rem] flex-col rounded-[1.5rem] border border-[#d5e3ff] bg-white p-6 text-left shadow-[0_1.5rem_3rem_rgba(148,163,184,0.16),0_0_2.5rem_rgba(34,211,238,0.24)] sm:p-8">
              <span
                aria-hidden="true"
                className="grid size-14 place-items-center rounded-full bg-[#eff6ff] ring-1 ring-[#dbeafe]"
              >
                <span className="block size-7 bg-portal-blue [mask-image:url('/icons/login-token.png')] [mask-position:center] [mask-repeat:no-repeat] [mask-size:contain]" />
              </span>
              <Link
                className="mt-auto flex w-full items-center justify-between rounded-xl border border-[#9bbcff] bg-white px-5 py-4 text-sm font-semibold text-portal-blue transition hover:-translate-y-0.5 hover:border-portal-blue hover:bg-[#f7faff] active:translate-y-0"
                href="/register"
              >
                Register via token code
                <span aria-hidden="true" className="text-2xl font-light text-portal-blue">
                  →
                </span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
