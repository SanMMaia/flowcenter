"use client";

import { useActionState, useState } from "react";
import { Plus, X } from "lucide-react";
import { createRequestAction } from "@/lib/actions/requests";
import { INITIAL_FORM_STATE, PRIORITIES, REQUEST_TYPES, optionsOf } from "@/lib/types";
import { SubmitButton } from "@/components/submit-button";

type Option = { id: string; nome: string };

export function NewRequestForm({
  clients,
  profiles,
}: {
  clients: Option[];
  profiles: Option[];
}) {
  const [open, setOpen] = useState(false);
  const [state, formAction] = useActionState(
    createRequestAction,
    INITIAL_FORM_STATE,
  );
  const [tipo, setTipo] = useState("correcao");
  const [prioridade, setPrioridade] = useState("normal");

  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className="btn btn-primary">
        <Plus className="h-4 w-4" />
        Nova solicitação
      </button>
    );
  }

  return (
    <form action={formAction} className="card space-y-4 p-5 sm:p-6">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold text-slate-900">Nova solicitação</h2>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="btn btn-ghost btn-sm"
        >
          <X className="h-4 w-4" />
          Fechar
        </button>
      </div>

      <div>
        <label htmlFor="titulo" className="label">
          Título *
        </label>
        <input
          id="titulo"
          name="titulo"
          required
          minLength={3}
          maxLength={200}
          autoFocus
          className="input"
          placeholder="Ex.: Erro ao gerar boleto no módulo financeiro"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label htmlFor="client_id" className="label">
            Cliente
          </label>
          <select id="client_id" name="client_id" defaultValue="" className="input">
            <option value="">Sem cliente</option>
            {clients.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nome}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="tipo" className="label">
            Tipo
          </label>
          <select
            id="tipo"
            name="tipo"
            value={tipo}
            onChange={(e) => setTipo(e.target.value)}
            className="input"
          >
            {optionsOf(REQUEST_TYPES).map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="prioridade" className="label">
            Prioridade
          </label>
          <select
            id="prioridade"
            name="prioridade"
            value={prioridade}
            onChange={(e) => setPrioridade(e.target.value)}
            className="input"
          >
            {optionsOf(PRIORITIES).map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="responsavel_id" className="label">
            Responsável
          </label>
          <select id="responsavel_id" name="responsavel_id" defaultValue="" className="input">
            <option value="">Eu mesmo</option>
            {profiles.map((p) => (
              <option key={p.id} value={p.id}>
                {p.nome}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="modulo" className="label">
            Módulo do Eobra
          </label>
          <input
            id="modulo"
            name="modulo"
            maxLength={80}
            className="input"
            placeholder="Ex.: Financeiro, Obras, Compras, Fiscal"
          />
        </div>
      </div>

      <div>
        <label htmlFor="descricao" className="label">
          Descrição
        </label>
        <textarea
          id="descricao"
          name="descricao"
          rows={4}
          className="input"
          placeholder="O que a construtora relatou, passos para reproduzir, o que já foi verificado..."
        />
      </div>

      {state.error ? (
        <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700 ring-1 ring-rose-200 ring-inset">
          {state.error}
        </p>
      ) : null}

      <div className="flex items-center gap-2">
        <SubmitButton pendingText="Criando...">Criar solicitação</SubmitButton>
        <button type="button" onClick={() => setOpen(false)} className="btn btn-ghost">
          Cancelar
        </button>
      </div>
    </form>
  );
}
