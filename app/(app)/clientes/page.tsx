import Link from "next/link";
import { redirect } from "next/navigation";
import { Building2, ChevronRight, Plus } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import type { ClientRow } from "@/lib/types";
import { ClientForm } from "@/components/client-form";

export const metadata = { title: "Clientes" };

export default async function ClientesPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data } = await supabase
    .from("clients")
    .select("*")
    .order("ativo", { ascending: false })
    .order("nome", { ascending: true });
  const clients = (data ?? []) as ClientRow[];

  return (
    <div className="space-y-7">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Clientes</h1>
        <p className="text-sm text-slate-500">
          Construtoras atendidas pelo suporte. O mapeamento com o ClickUp pré-preenche o campo{" "}
          <strong>Clientes x Produtos</strong> na conversão de tarefas.
        </p>
      </header>

      <details className="card group p-5 open:space-y-5">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3">
          <span className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
              <Plus className="h-4 w-4" />
            </span>
            Cadastrar novo cliente
          </span>
          <span className="text-xs font-medium text-indigo-600 group-open:hidden">Abrir formulário</span>
          <span className="hidden text-xs font-medium text-slate-400 group-open:inline">Fechar</span>
        </summary>
        <div className="border-t border-slate-100 pt-5">
          <ClientForm mode="create" />
        </div>
      </details>

      {clients.length === 0 ? (
        <div className="card flex flex-col items-center gap-2 px-4 py-12 text-center">
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 text-slate-400">
            <Building2 className="h-5 w-5" />
          </span>
          <p className="text-sm text-slate-500">
            Nenhum cliente cadastrado ainda. Use o formulário acima para cadastrar a primeira construtora.
          </p>
        </div>
      ) : (
        <ul className="grid gap-3 lg:grid-cols-2">
          {clients.map((client) => (
            <li key={client.id}>
              <Link
                href={`/clientes/${client.id}`}
                className="card group flex items-center gap-4 p-4 transition-colors hover:border-indigo-200 hover:bg-indigo-50/30"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-sm font-semibold text-slate-600">
                  {client.nome.slice(0, 2).toUpperCase()}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-semibold text-slate-900 group-hover:text-indigo-700">
                      {client.nome}
                    </p>
                    {!client.ativo ? (
                      <span className="chip bg-zinc-100 text-zinc-500 ring-1 ring-zinc-200 ring-inset">Inativo</span>
                    ) : null}
                  </div>
                  <p className="mt-0.5 truncate text-xs text-slate-500">
                    {[client.contato_nome, client.contato_telefone, client.contato_email]
                      .filter(Boolean)
                      .join(" · ") || "Sem contato cadastrado"}
                  </p>
                  {client.clickup_client_product_option ? (
                    <p className="mt-1 inline-flex items-center gap-1 rounded-md bg-slate-50 px-1.5 py-0.5 text-[11px] font-medium text-slate-500 ring-1 ring-slate-200 ring-inset">
                      ClickUp: {client.clickup_client_product_option}
                    </p>
                  ) : null}
                </div>
                <ChevronRight className="h-4 w-4 shrink-0 text-slate-300 group-hover:text-indigo-500" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
