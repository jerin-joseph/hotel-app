"use client";

import { useActionState } from "react";
import type { CancelState } from "./actions";

type Props = {
  action: (previous: CancelState, formData: FormData) => Promise<CancelState>;
};

export function CancelBookingButton({ action }: Props) {
  const [state, formAction, pending] = useActionState(action, { error: null });

  return (
    <form
      action={formAction}
      onSubmit={(event) => {
        if (!confirm("Cancel this booking? The guest will lose their room."))
          event.preventDefault();
      }}
      className="mt-6"
    >
      {state.error && (
        <p role="alert" className="mb-2 text-red-600">
          {state.error}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="rounded border border-red-600 px-4 py-2 text-red-600 disabled:opacity-50"
      >
        {pending ? "Cancelling…" : "Cancel booking"}
      </button>
    </form>
  );
}
