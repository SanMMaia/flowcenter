"use client";

import { useActionState } from "react";
import { updateProfileAction } from "@/lib/actions/profile";
import { INITIAL_FORM_STATE, type ProfileRow } from "@/lib/types";
import { SubmitButton } from "@/components/submit-button";

export function ProfileForm({ profile }: { profile: ProfileRow }) {
  const [state, formAction] = useActionState(
    updateProfileAction,
    INITIAL_FORM_STATE,
  );

  return (
    <form action={formAction} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="nome" className="label">
            Seu nome
          </label>
          <input
            id="nome"
            name="nome"
            required
            minLength={2}
            defaultValue={profile.nome}
            className="input"
          />
        </div>
        <div>
          <label htmlFor="clickup_user_id" className="label">
            Seu ID de usuário no ClickUp
          </label>
          <input
            id="clickup_user_id"
            name="clickup_user_id"
            defaultValue={profile.clickup_user_id ?? ""}
            className="input"
            placeholder="Preenchido na Fase 2 (Minhas tarefas)"
          />
        </div>
      </div>

      {state.error ? (
        <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700 ring-1 ring-rose-200 ring-inset">
          {state.error}
        </p>
      ) : null}
      {state.success ? (
        <p className="text-sm font-medium text-emerald-700">{state.success}</p>
      ) : null}

      <SubmitButton pendingText="Salvando...">Salvar perfil</SubmitButton>
    </form>
  );
}
