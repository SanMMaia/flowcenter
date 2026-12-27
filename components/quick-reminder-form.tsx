"use client";

import { useActionState, useEffect, useRef } from "react";
import { BellPlus } from "lucide-react";
import { createReminderAction } from "@/lib/actions/reminders";
import { INITIAL_FORM_STATE } from "@/lib/types";
import { requestNumber } from "@/lib/format";
import { SubmitButton } from "@/components/submit-button";

type ClientOption = { id: string; nome: string };
type RequestOption = { id: string; numero: number; titulo: string };

export function QuickReminderForm({
  clients = [],
  requests = [],
  requestId,
}: {
  clients?: ClientOption[];
  requests?: RequestOption[];
  requestId?: string;
}) {
  const [state, formAction] = useActionState(
    createReminderAction,
    INITIAL_FORM_STATE,
  );
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.ts) formRef.current?.reset();
  }, [state.ts]);

  const showLinks = !requestId && (clients.length > 0 || requests.length > 0);

  return (
    <form ref={formRef} action={formAction} className="card p-4 sm:p-5">
      {requestId ? <input type="hidden" name="request_id" value={requestId} /> : null}

      <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
        <BellPlus className="h-4 w-4 text-indigo-600" />
        Capturar lembrete
        <span className="text-xs font-normal text-slate-400">— anote agora, decida depois</span>
      </div>

      <div className="mt-3 space-y-2">
        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            name="titulo"
            required
            minLength={2}
            maxLength={200}
            placeholder="Ex.: Cobrar retorno da Acip sobre a correção da NF"
            aria-label="Lembrete"
            className="input sm:flex-1"
          />
          <input
            name="lembrar_em"
            type="datetime-local"
            aria-label="Lembrar em (opcional)"
            title="Quando lembrar (opcional)"
            className="input text-slate-600 sm:w-52"
          />
          <SubmitButton
            className="btn btn-primary sm:w-auto"
            pendingText="Salvando..."
          >
            Salvar
          </SubmitButton>
        </div>

        {showLinks ? (
          <div className="grid gap-2 sm:grid-cols-2">
            {clients.length > 0 ? (
              <select
                name="client_id"
                aria-label="Cliente (opcional)"
                defaultValue=""
                className="input text-slate-600"
              >
                <option value="">Cliente (opcional)</option>
                {clients.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nome}
                  </option>
                ))}
              </select>
            ) : null}
            {requests.length > 0 ? (
              <select
                name="request_id"
                aria-label="Solicitação (opcional)"
                defaultValue=""
                className="input text-slate-600"
              >
                <option value="">Solicitação (opcional)</option>
                {requests.map((r) => (
                  <option key={r.id} value={r.id}>
                    {requestNumber(r.numero)} · {r.titulo}
                  </option>
                ))}
              </select>
            ) : null}
          </div>
        ) : null}
      </div>

      {state.error ? (
        <p className="mt-2 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700 ring-1 ring-rose-200 ring-inset">
          {state.error}
        </p>
      ) : null}
      {state.success ? (
        <p className="mt-2 text-xs font-medium text-emerald-700">{state.success}</p>
      ) : null}
    </form>
  );
}
