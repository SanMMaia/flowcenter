"use client";

import { useActionState, useEffect, useRef } from "react";
import { createClientAction, updateClientAction } from "@/lib/actions/clients";
import { INITIAL_FORM_STATE, type ClientRow } from "@/lib/types";
import { SubmitButton } from "@/components/submit-button";

export function ClientForm({
  mode,
  client,
}: {
  mode: "create" | "edit";
  client?: Partial<ClientRow>;
}) {
  const action = mode === "create" ? createClientAction : updateClientAction;
  const [state, formAction] = useActionState(action, INITIAL_FORM_STATE);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (mode === "create" && state.ts) formRef.current?.reset();
  }, [state.ts, mode]);

  return (
    <form ref={formRef} action={formAction} className="space-y-4">
      {mode === "edit" && client?.id ? (
        <input type="hidden" name="id" value={client.id} />
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor={`nome-${mode}`} className="label">
            Construtora *
          </label>
          <input
            id={`nome-${mode}`}
            name="nome"
            required
            minLength={2}
            maxLength={120}
            defaultValue={client?.nome ?? ""}
            className="input"
            placeholder="Ex.: Acip Construções"
          />
        </div>
        <div>
          <label htmlFor={`contato-nome-${mode}`} className="label">
            Contato
          </label>
          <input
            id={`contato-nome-${mode}`}
            name="contato_nome"
            maxLength={120}
            defaultValue={client?.contato_nome ?? ""}
            className="input"
            placeholder="Nome de quem fala com o suporte"
          />
        </div>
        <div>
          <label htmlFor={`contato-telefone-${mode}`} className="label">
            Telefone / WhatsApp
          </label>
          <input
            id={`contato-telefone-${mode}`}
            name="contato_telefone"
            maxLength={40}
            defaultValue={client?.contato_telefone ?? ""}
            className="input"
            placeholder="(00) 00000-0000"
          />
        </div>
        <div>
          <label htmlFor={`contato-email-${mode}`} className="label">
            E-mail do contato
          </label>
          <input
            id={`contato-email-${mode}`}
            name="contato_email"
            type="email"
            maxLength={120}
            defaultValue={client?.contato_email ?? ""}
            className="input"
            placeholder="contato@construtora.com.br"
          />
        </div>
        <div>
          <label htmlFor={`clickup-option-${mode}`} className="label">
            Opção no ClickUp · Clientes x Produtos
          </label>
          <input
            id={`clickup-option-${mode}`}
            name="clickup_client_product_option"
            maxLength={120}
            defaultValue={client?.clickup_client_product_option ?? ""}
            className="input"
            placeholder="Ex.: Acip - Eobra"
          />
          <p className="mt-1 text-xs text-slate-400">
            Usada para pré-preencher o campo personalizado ao converter em tarefa no ClickUp.
          </p>
        </div>
        <div className="sm:col-span-2">
          <label htmlFor={`observacoes-${mode}`} className="label">
            Observações
          </label>
          <textarea
            id={`observacoes-${mode}`}
            name="observacoes"
            rows={3}
            defaultValue={client?.observacoes ?? ""}
            className="input"
            placeholder="Particularidades da construtora, módulos contratados, contatos adicionais..."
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

      <div className="flex items-center gap-2">
        <SubmitButton pendingText="Salvando...">
          {mode === "create" ? "Cadastrar cliente" : "Salvar alterações"}
        </SubmitButton>
      </div>
    </form>
  );
}
