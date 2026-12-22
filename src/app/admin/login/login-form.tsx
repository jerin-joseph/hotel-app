"use client";

import { useActionState } from "react";
import { logIn, type LoginState } from "./actions";
import { inputClass, labelClass, primaryButtonClass } from "@/lib/ui";

const initialState: LoginState = { error: null, email: "" };

export function LoginForm() {
  const [state, formAction, pending] = useActionState(logIn, initialState);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <label className={labelClass}>
        Email
        <input
          type="email"
          name="email"
          defaultValue={state.email}
          required
          autoComplete="username"
          className={inputClass}
        />
      </label>
      <label className={labelClass}>
        Password
        <input
          type="password"
          name="password"
          required
          autoComplete="current-password"
          className={inputClass}
        />
      </label>
      {state.error && (
        <p
          role="alert"
          className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700"
        >
          {state.error}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className={`mt-2 ${primaryButtonClass}`}
      >
        {pending ? "Logging in…" : "Log in"}
      </button>
    </form>
  );
}
