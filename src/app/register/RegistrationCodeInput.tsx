"use client";

import { useRef, useState } from "react";

const CODE_LENGTH = 8;
const CODE_CHARACTER_PATTERN = /[A-Za-z0-9]/g;

function sanitizeCode(value: string): string[] {
  return (value.match(CODE_CHARACTER_PATTERN) ?? [])
    .join("")
    .toUpperCase()
    .slice(0, CODE_LENGTH)
    .split("");
}

export function RegistrationCodeInput({
  error,
  isPending,
}: {
  error?: string;
  isPending?: boolean;
}) {
  const [characters, setCharacters] = useState<string[]>(
    Array.from({ length: CODE_LENGTH }, () => ""),
  );
  const inputsRef = useRef<Array<HTMLInputElement | null>>([]);
  const code = characters.join("");
  const isComplete = code.length === CODE_LENGTH;

  function focusInput(index: number): void {
    inputsRef.current[index]?.focus();
    inputsRef.current[index]?.select();
  }

  function updateCharacters(startIndex: number, value: string): void {
    const nextCharacters = sanitizeCode(value);
    if (nextCharacters.length === 0) return;

    setCharacters((current) => {
      const next = [...current];

      for (let offset = 0; offset < nextCharacters.length; offset += 1) {
        const index = startIndex + offset;
        if (index < CODE_LENGTH) next[index] = nextCharacters[offset];
      }

      return next;
    });

    focusInput(Math.min(startIndex + nextCharacters.length, CODE_LENGTH - 1));
  }

  return (
    <div className="grid gap-5">
      <input name="code" type="hidden" value={code} />
      <fieldset className="grid gap-3">
        <legend className="sr-only">Registration code</legend>
        <div className="grid grid-cols-4 gap-2 sm:grid-cols-8 sm:gap-3">
          {characters.map((character, index) => (
            <input
              aria-label={`Registration code character ${index + 1}`}
              autoComplete={index === 0 ? "one-time-code" : "off"}
              className="aspect-square w-full rounded-2xl border border-portal-input-border bg-portal-input text-center font-mono text-2xl font-semibold uppercase text-portal-ink outline-none transition placeholder:text-portal-placeholder focus:border-portal-primary focus:bg-portal-input-active focus:ring-4 focus:ring-portal-primary-focus/30"
              inputMode="text"
              key={index}
              maxLength={1}
              onChange={(event) => updateCharacters(index, event.target.value)}
              onFocus={(event) => event.target.select()}
              onKeyDown={(event) => {
                if (event.key === "Backspace" && !characters[index] && index > 0) {
                  event.preventDefault();
                  focusInput(index - 1);
                  return;
                }

                if (event.key === "ArrowLeft" && index > 0) {
                  event.preventDefault();
                  focusInput(index - 1);
                  return;
                }

                if (event.key === "ArrowRight" && index < CODE_LENGTH - 1) {
                  event.preventDefault();
                  focusInput(index + 1);
                }
              }}
              onPaste={(event) => {
                event.preventDefault();
                updateCharacters(index, event.clipboardData.getData("text"));
              }}
              ref={(node) => {
                inputsRef.current[index] = node;
              }}
              type="text"
              value={character}
            />
          ))}
        </div>
      </fieldset>

      {error ? (
        <p
          className="rounded-2xl bg-portal-warning-background p-4 text-sm leading-7 text-portal-warning-text"
          role="alert"
        >
          {error}
        </p>
      ) : null}

      <button
        className="rounded-2xl bg-portal-primary px-5 py-3.5 text-sm font-semibold text-portal-ink transition hover:bg-portal-primary-focus disabled:cursor-not-allowed disabled:opacity-50"
        disabled={!isComplete || isPending}
        type="submit"
      >
        {isPending ? "Verifying..." : "Verify Code"}
      </button>
    </div>
  );
}
