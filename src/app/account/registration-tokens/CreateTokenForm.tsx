"use client";

import { CheckCircle2, Eye, EyeOff, KeyRound } from "lucide-react";
import { useActionState, useState } from "react";

import {
  createRegistrationToken,
  type CreateTokenState,
} from "./actions";

const initialState: CreateTokenState = {};

export function CreateTokenForm() {
  const [state, formAction, isPending] = useActionState(
    createRegistrationToken,
    initialState,
  );
  const [visibleInvitationId, setVisibleInvitationId] = useState<string | null>(null);
  const isCodeVisible = visibleInvitationId === state.invitation?.id;

  return (
    <section className="grid gap-5 rounded-[2rem] border border-portal-card-border bg-portal-card p-6 shadow-sm sm:p-8 lg:grid-cols-[1fr_0.9fr]">
      <div>
        <div className="flex items-center gap-3">
          <span className="grid size-11 place-items-center rounded-full bg-portal-input text-portal-primary">
            <KeyRound aria-hidden="true" className="size-5" strokeWidth={1.8} />
          </span>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-portal-primary">
              Create Token
            </p>
            <h2 className="mt-1 text-3xl font-semibold tracking-[-0.04em] text-portal-ink">
              Generate a registration token
            </h2>
          </div>
        </div>

        <p className="mt-4 max-w-2xl text-sm leading-7 text-portal-muted">
          Create a single-use token that a user can claim from the public portal.
          After the user completes registration, an administrator can approve the
          pending account.
        </p>

        <form action={formAction} className="mt-7">
          <button
            className="rounded-2xl bg-portal-primary px-5 py-3.5 text-sm font-semibold text-portal-ink transition hover:bg-portal-primary-focus disabled:cursor-not-allowed disabled:opacity-60"
            disabled={isPending}
            type="submit"
          >
            {isPending ? "Creating token..." : "Create Registration Token"}
          </button>
        </form>

        {state.error ? (
          <p
            className="mt-5 rounded-2xl bg-portal-warning-background p-4 text-sm leading-7 text-portal-warning-text"
            role="alert"
          >
            {state.error}
          </p>
        ) : null}
      </div>

      <div className="rounded-[1.5rem] border border-portal-input-border bg-portal-input p-5">
        {state.invitation ? (
          <div>
            <div className="flex items-center gap-2 text-portal-primary">
              <CheckCircle2 aria-hidden="true" className="size-5" strokeWidth={1.8} />
              <p className="text-sm font-semibold">Token created</p>
            </div>
            <label className="mt-5 grid gap-2 text-sm font-semibold text-portal-ink">
              Registration code
              <span className="flex rounded-2xl border border-portal-card-border bg-portal-card focus-within:border-portal-primary">
                <input
                  className="min-w-0 flex-1 rounded-l-2xl bg-transparent px-4 py-3 font-mono text-lg tracking-[0.12em] text-portal-ink outline-none"
                  readOnly
                  type={isCodeVisible ? "text" : "password"}
                  value={state.invitation.code}
                />
                <button
                  aria-label={isCodeVisible ? "Hide registration code" : "Show registration code"}
                  className="inline-flex w-14 items-center justify-center rounded-r-2xl text-portal-muted transition hover:text-portal-primary"
                  onClick={() => {
                    setVisibleInvitationId((current) =>
                      current === state.invitation?.id ? null : state.invitation?.id ?? null,
                    );
                  }}
                  title={isCodeVisible ? "Hide code" : "Show code"}
                  type="button"
                >
                  {isCodeVisible ? (
                    <EyeOff aria-hidden="true" className="size-5" strokeWidth={1.8} />
                  ) : (
                    <Eye aria-hidden="true" className="size-5" strokeWidth={1.8} />
                  )}
                </button>
              </span>
            </label>
            <p className="mt-4 text-sm leading-7 text-portal-muted">
              The code is hidden by default. Reveal it only when you are ready to
              copy or share it with the intended user.
            </p>
          </div>
        ) : (
          <div>
            <p className="text-sm font-semibold text-portal-ink">No token created yet</p>
            <p className="mt-3 text-sm leading-7 text-portal-muted">
              The generated code will appear here after creation. Share it only
              with the user who should complete registration.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
