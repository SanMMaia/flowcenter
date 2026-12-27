"use client";

import { useActionState } from "react";
import { signIn } from "@/lib/actions/auth";
import { INITIAL_FORM_STATE } from "@/lib/types";
import { SubmitButton } from "@/components/submit-button";

export function LoginForm() {
  const [state, formAction] = useActionState(signIn, INITIAL_FORM_STATE);

  return (
    <form action={formAction} className="space-y-4">
      <div>
        <label htmlFor="email" className="label">
          E-mail
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          placeholder="voce@eobra.com.br"
          className="input"
        />
      </div>
      <div>
        <label htmlFor="password" className="label">
          Senha
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          placeholder="••••••••"
          className="input"
        />
      </div>

      {state.error ? (
        <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700 ring-1 ring-rose-200 ring-inset">
          {state.error}
        </p>
      ) : null}

      <SubmitButton className="btn btn-primary w-full" pendingText="Entrando...">
        Entrar
      </SubmitButton>

      <p className="text-center text-xs text-slate-400">
        Acesso restrito à equipe de suporte do Eobra. Contas são criadas pelo administrador no
        Supabase.
      </p>
    </form>
  );
}
