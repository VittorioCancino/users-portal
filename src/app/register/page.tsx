import { RegisterFlow } from "./RegisterFlow";

export default function RegisterPage() {
  return (
    <main className="grid min-h-dvh place-items-center px-5 py-8 sm:px-8 sm:py-10">
      <section className="w-full max-w-[34rem] rounded-[2rem] border border-portal-card-border bg-portal-card p-6 shadow-[0_2rem_5rem_rgba(57,190,248,0.12)] sm:p-8">
        <RegisterFlow />
      </section>
    </main>
  );
}
