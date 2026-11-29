"use client";
import { useActionState } from "react";
import { login, type LoginState } from "../actions";

export function LoginForm() {
  const [state, action, pending] = useActionState<LoginState, FormData>(login, {});
  return (
    <form action={action} className="cms-login-form">
      <label htmlFor="cms-password">Passwort</label>
      <input id="cms-password" name="password" type="password" autoComplete="current-password" required autoFocus />
      {state.error && (
        <p className="cms-error" role="alert">
          {state.error}
        </p>
      )}
      <button type="submit" className="cms-btn cms-btn-primary" disabled={pending}>
        {pending ? "Anmelden …" : "Anmelden"}
      </button>
    </form>
  );
}
