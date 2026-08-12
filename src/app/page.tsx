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
    <main className="relative min-h-dvh overflow-hidden bg-[url('/backgrounds/maintainer-split.png')] bg-cover bg-center bg-no-repeat">
      <section className="relative grid min-h-dvh w-full lg:grid-cols-2">
        <div className="flex min-h-dvh items-center bg-[url('/backgrounds/maintainer-left.png')] bg-[length:100%_100%] bg-center bg-no-repeat px-8 py-16 sm:px-14 lg:px-16">
          <div className="max-w-[42rem] text-white">
            <p className="text-xs font-bold uppercase tracking-[0.24em] text-[#3b82f6]">
              Service Maintainer
            </p>
            <h1 className="mt-5 text-5xl font-semibold tracking-[-0.055em] sm:text-6xl lg:text-[4.5rem]">
              Maintainer Portal
            </h1>
          </div>
        </div>

        <div className="flex items-center px-8 py-16 sm:px-14 lg:px-16">
          <div className="w-full max-w-[40rem]">
            <p className="text-center text-base font-semibold leading-8 text-portal-ink sm:text-lg">
              Use the bootstrap maintainer account to configure this user-portal
              instance, define administrators, and open user workflows when the
              service is ready.
            </p>

            <form action={loginAsMaintainer} className="mt-10">
              <button
                className="flex w-full items-center justify-center rounded-2xl bg-[linear-gradient(100deg,#101b55,#1d4ed8)] px-5 py-5 text-base font-semibold text-white shadow-[0_1rem_2rem_rgba(30,64,175,0.20)] transition hover:-translate-y-0.5 hover:brightness-110 active:translate-y-0"
                type="submit"
              >
                Login as service maintainer
              </button>
            </form>

            <div className="mx-auto mt-8 flex max-w-md items-start gap-3 text-left">
              <span
                aria-hidden="true"
                className="mt-1 grid size-9 shrink-0 place-items-center rounded-full bg-[#eff6ff] ring-1 ring-[#bfdbfe]"
              >
                <span className="block size-5 bg-[#1e3a8a] [mask-image:url('/icons/information.png')] [mask-position:center] [mask-repeat:no-repeat] [mask-size:contain]" />
              </span>
              <p className="text-sm leading-7 text-portal-muted">
                Maintainer credentials are generated during service bootstrap and are
                scoped to this user-portal service.
              </p>
            </div>

            <Link
              className="mt-8 flex justify-center text-xl font-semibold tracking-[-0.025em] text-portal-blue transition hover:text-portal-ink sm:text-2xl"
              href="/login"
            >
              User or administrator login
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
