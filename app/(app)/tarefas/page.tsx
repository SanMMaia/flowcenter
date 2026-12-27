import Link from "next/link";
import { CheckCircle2, Circle, ListChecks, RefreshCw, SquareArrowOutUpRight } from "lucide-react";
import { hasClickUpEnv } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Tarefas ClickUp" };

const ROADMAP = [
  "Escolher as listas/espaços do ClickUp que o app acompanha",
  "Espelhar as tarefas localmente (sincronizar sob demanda + automática)",
  "Filtrar por minhas tarefas, abertas, lista e status; sinalizar o que mudou",
  "Criar tarefa avulsa no ClickUp",
  "Converter lembrete ou solicitação em tarefa preenchendo Clientes x Produtos e Produtos",
];

export default async function TarefasPage() {
  const clickupConfigured = hasClickUpEnv();
  const supabase = await createClient();
  const { data } = await supabase
    .from("clickup_lists")
    .select("list_id, nome, space_nome, folder_nome, ativo, ultima_sincronizacao_em")
    .order("nome");
  const lists = (data ?? []) as {
    list_id: string;
    nome: string;
    space_nome: string | null;
    folder_nome: string | null;
    ativo: boolean;
    ultima_sincronizacao_em: string | null;
  }[];

  return (
    <div className="space-y-7">
      <header className="space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Tarefas do ClickUp</h1>
          <span className="chip bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200 ring-inset">Fase 2</span>
        </div>
        <p className="text-sm text-slate-500">
          Aqui você vai acompanhar as tarefas das listas monitoradas e criar tarefas a partir de
          lembretes e solicitações.
        </p>
      </header>

      <section className="card flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
            <ListChecks className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              {clickupConfigured
                ? "Credenciais do ClickUp configuradas"
                : "Integração com o ClickUp ainda não configurada"}
            </h2>
            <p className="mt-1 max-w-xl text-sm leading-relaxed text-slate-500">
              {clickupConfigured
                ? "As variáveis CLICKUP_API_TOKEN e CLICKUP_TEAM_ID estão presentes. A sincronização das listas e a criação de tarefas serão liberadas na Fase 2."
                : "Cadastre CLICKUP_API_TOKEN e CLICKUP_TEAM_ID nas variáveis de ambiente para habilitar a leitura e a criação de tarefas na Fase 2."}
            </p>
          </div>
        </div>
        <button
          type="button"
          disabled
          className="btn btn-secondary shrink-0"
          title="Disponível na Fase 2"
        >
          <RefreshCw className="h-4 w-4" />
          Atualizar agora
        </button>
      </section>

      <div className="grid items-start gap-6 lg:grid-cols-2">
        <section className="card p-5 sm:p-6">
          <h2 className="text-sm font-semibold text-slate-900">O que entra nesta etapa</h2>
          <ul className="mt-4 space-y-3">
            {ROADMAP.map((item) => (
              <li key={item} className="flex items-start gap-2.5 text-sm text-slate-600">
                <Circle className="mt-0.5 h-4 w-4 shrink-0 text-slate-300" />
                {item}
              </li>
            ))}
          </ul>
          <p className="mt-5 rounded-xl bg-slate-50 p-3 text-xs leading-relaxed text-slate-500">
            Enquanto isso, você já pode cadastrar clientes, abrir solicitações com timeline de retornos
            e capturar lembretes — tudo isso será vinculado às tarefas do ClickUp na Fase 2.
          </p>
        </section>

        <section className="card p-5 sm:p-6">
          <h2 className="text-sm font-semibold text-slate-900">Listas monitoradas</h2>
          {lists.length === 0 ? (
            <div className="mt-4 rounded-xl border border-dashed border-slate-200 px-4 py-8 text-center">
              <p className="text-sm text-slate-500">Nenhuma lista monitorada ainda.</p>
              <p className="mt-1 text-xs text-slate-400">
                Na Fase 2 você escolherá aqui quais listas/espaços o app acompanha.
              </p>
            </div>
          ) : (
            <ul className="mt-4 space-y-2">
              {lists.map((list) => (
                <li
                  key={list.list_id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/80 p-3 text-sm"
                >
                  <span className="min-w-0">
                    <span className="block truncate font-medium text-slate-900">{list.nome}</span>
                    <span className="block truncate text-xs text-slate-500">
                      {[list.space_nome, list.folder_nome].filter(Boolean).join(" · ") || "—"}
                    </span>
                  </span>
                  {list.ativo ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                  ) : (
                    <Circle className="h-4 w-4 shrink-0 text-slate-300" />
                  )}
                </li>
              ))}
            </ul>
          )}
          <Link href="/solicitacoes" className="link mt-4 inline-flex items-center gap-1.5 text-xs font-medium">
            <SquareArrowOutUpRight className="h-3.5 w-3.5" />
            Ir para solicitações
          </Link>
        </section>
      </div>
    </div>
  );
}
