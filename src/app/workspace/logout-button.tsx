"use client";

import { useActionState, useEffect } from "react";
import { Button } from "../../components/ui/button";
import { signOutAction } from "./actions";

export function LogoutButton() {
  const [state, action, pending] = useActionState(signOutAction, null);
  useEffect(() => {
    if (state === "signed-out") window.location.assign("/");
  }, [state]);

  return (
    <form action={action}>
      <Button type="submit" disabled={pending}>
        {pending ? "Saindo…" : "Sair"}
      </Button>
      <p role="status" aria-live="polite">
        {state === "failed" ? "Não foi possível sair. Tente novamente." : ""}
      </p>
    </form>
  );
}
