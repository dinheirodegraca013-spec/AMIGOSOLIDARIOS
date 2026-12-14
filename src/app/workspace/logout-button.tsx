"use client";

import { useActionState, useEffect } from "react";
import { signOutAction } from "./actions";

export function LogoutButton() {
  const [state, action, pending] = useActionState(signOutAction, null);
  useEffect(() => {
    if (state === "signed-out") window.location.assign("/");
  }, [state]);

  return (
    <form action={action}>
      <button
        className="min-h-11 rounded-lg bg-emerald-800 px-4 py-2 text-white enabled:hover:bg-emerald-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
        type="submit"
        disabled={pending}
      >
        {pending ? "Saindo…" : "Sair"}
      </button>
      <p role="status" aria-live="polite">
        {state === "failed" ? "Não foi possível sair. Tente novamente." : ""}
      </p>
    </form>
  );
}
