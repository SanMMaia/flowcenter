"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { CalendarClock } from "lucide-react";
import { addReturnAction } from "@/lib/actions/requests";
import {
  INITIAL_FORM_STATE,
  REQUEST_STATUSES,
  RETURN_ORIGINS,
  optionsOf,
  type FormState,
  type RequestStatus,
} from "@/lib/types";
import { spDatePlusDays, toSaoPauloInputValue } from "@/lib/format";
import { SubmitButton } from "@/components/submit-button";
import { cn } from "@/lib/utils";

const PRESETS: { label: string; days: number }[] = [
  { label: "Amanhã 09h", days: 1 },
  { label: "Em 2 dias", days: 2 },
  { label: "Em 1 semana", days: 7 },
];

type ReturnFormProps = {
  requestId: string;
  currentStatus: RequestStatus;
  hasNextReturn: boolean;
};

export function ReturnForm(props: ReturnFormProps) {
  const [state, formAction] = useActionState(addReturnAction, INITIAL_FORM_STATE);

  // A cada retorno salvo (ts muda), o formulário interno é remontado e volta ao estado inicial.
  return (
    <ReturnFormFields
      key={state.ts ?? 0}
      {...props}
      state={state}
      formAction={formAction}
    />
  );
}

function ReturnFormFields({
  requestId,
  currentStatus,
  hasNextReturn,
  state,
  formAction,
}: ReturnFormProps & {
  state: FormState;
  formAction: (payload: FormData) => void;
}) {
  const [proximo, setProximo] = useState("");
  const formRef = useRef<HTMLFormElement>(null);
  const ocorridoRef = useRef<HTMLInputElement>(null);

  // Preenche "quando aconteceu" com o horário de São Paulo depois da hidratação,
  // evitando diferença entre servidor e cliente.
  useEffect(() => {
    if (ocorridoRef.current && !ocorridoRef.current.value) {
      ocorridoRef.current.value = toSaoPauloInputValue();
    }
  }, []);

  return (
    <form ref={formRef} action={formAction} className="card p-5">
      <input type="hidden" name="request_id" value={requestId} />

      <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
        <CalendarClock className="h-4 w-4 text-indigo-600" />
        Registrar retorno
      </div>

      <div className="mt-4 space-y-4">
        <div>
          <label htmlFor="conteudo" className="label">
            O que aconteceu? *
          </label>
          <textarea
            id="conteudo"
            name="conteudo"
            required
            rows={3}
            className="input"
            placeholder="Ex.: Cliente confirmou que a nota voltou a emitir. Retornei pedindo validação do restante da equipe."
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="origem" className="label">
              Origem
            </label>
            <select id="origem" name="origem" defaultValue="suporte" className="input">
              {optionsOf(RETURN_ORIGINS)
                .filter((o) => o.value !== "sistema")
                .map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
            </select>
          </div>
          <div>
            <label htmlFor="ocorrido_em" className="label">
              Quando aconteceu
            </label>
            <input
              ref={ocorridoRef}
              id="ocorrido_em"
              name="ocorrido_em"
              type="datetime-local"
              className="input"
            />
          </div>
          <div>
            <label htmlFor="status" className="label">
              Status da solicitação
            </label>
            <select id="status" name="status" defaultValue="" className="input">
              <option value="">Manter ({REQUEST_STATUSES[currentStatus]})</option>
              {optionsOf(REQUEST_STATUSES).map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="proximo_retorno_em" className="label">
            Próximo retorno
          </label>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <input
              id="proximo_retorno_em"
              name="proximo_retorno_em"
              type="datetime-local"
              value={proximo}
              onChange={(e) => setProximo(e.target.value)}
              className="input sm:w-56"
            />
            <div className="flex flex-wrap items-center gap-1.5">
              {PRESETS.map((preset) => {
                const value = spDatePlusDays(preset.days, "09:00");
                const active = proximo === value;
                return (
                  <button
                    key={preset.days}
                    type="button"
                    onClick={() => setProximo(active ? "" : value)}
                    className={cn(
                      "rounded-full border px-2.5 py-1 text-xs font-medium transition-colors",
                      active
                        ? "border-indigo-300 bg-indigo-50 text-indigo-700"
                        : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50",
                    )}
                  >
                    {preset.label}
                  </button>
                );
              })}
              {proximo ? (
                <button
                  type="button"
                  onClick={() => setProximo("")}
                  className="text-xs text-slate-400 hover:text-slate-600"
                >
                  limpar
                </button>
              ) : null}
            </div>
          </div>
          {hasNextReturn && !proximo ? (
            <label className="mt-2 flex items-center gap-2 text-xs text-slate-500">
              <input
                type="checkbox"
                name="limpar_proximo_retorno"
                value="1"
                className="h-3.5 w-3.5 rounded border-slate-300"
              />
              Remover o próximo retorno já agendado
            </label>
          ) : (
            <p className="mt-1.5 text-xs text-slate-400">
              Deixe em branco para não agendar um novo retorno.
            </p>
          )}
        </div>

        {state.error ? (
          <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700 ring-1 ring-rose-200 ring-inset">
            {state.error}
          </p>
        ) : null}
        {state.success ? (
          <p className="text-sm font-medium text-emerald-700">{state.success}</p>
        ) : null}

        <div className="flex items-center gap-2">
          <SubmitButton pendingText="Registrando...">Registrar retorno</SubmitButton>
        </div>
      </div>
    </form>
  );
}
