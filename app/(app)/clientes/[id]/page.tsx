import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, Bell, ClipboardList } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import type { ClientRow, RequestStatus } from "@/lib/types";
import { toggleClientActiveAction } from "@/lib/actions/clients";
import { ClientForm } from "@/components/client-form";
import { StatusBadge } from "@/components/badges";
import { formatSmartDateTime, requestNumber } from "@/lib/format";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type ClientRequestItem = {
  id: string;
  numero: number;
  titulo: string;
  status: RequestStatus;
  proximo_retorno_em: string | null;
  created_at: string;
};

export default async function ClienteDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!UUID_RE.test(id)) notFound();

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const [clientRes, requestsRes, remindersCountRes] = await Promise.all([
    supabase.from("clients").select("*").eq("id", id).maybeSingle(),
    supabase
      .from("requests")
      .select("id, numero, titulo, status, proximo_retorno_em, created_at")
      .eq("client_id", id)
      .order("created_at", { ascending: false })
      .limit(10),
    supabase
      .from("reminders")
      .select("id", { count: "exact", head: true })
      .eq("client_id", id)
      .eq("status", "pendente"),
  ]);

  const client = clientRes.data as ClientRow | null;
  if (!client) notFound();

  const requests = (requestsRes.data ?? []) as ClientRequestItem[];
  const pendingReminders = remindersCountRes.count ?? 0;

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/clientes"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 transition-colors hover:text-slate-800"
        >
          <ArrowLeft className="h-4 w-4" />
          Voltar para clientes
        </Link>
      </div>

      <header className="flex flex-wrap items-center gap-2">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">{client.nome}</h1>
        {client.ativo ? (
          <span className="chip bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200 ring-inset">Ativo</span>
        ) : (
          <span className="chip bg-zinc-100 text-zinc-500 ring-1 ring-zinc-200 ring-inset">Inativo</span>
        )}
      </header>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <section className="card p-5 sm:p-6">
          <h2 className="text-sm font-semibold text-slate-900">Dados do cliente</h2>
          <div className="mt-4">
            <ClientForm mode="edit" client={client} />
          </div>
        </section>

        <aside className="space-y-5">
          <section className="card p-5">
            <form action={toggleClientActiveAction} className="flex items-center justify-between gap-3">
              <input type="hidden" name="id" value={client.id} />
              <input type="hidden" name="ativar" value={client.ativo ? "0" : "1"} />
              <p className="text-xs leading-relaxed text-slate-500">
                {client.ativo
                  ? "Cliente ativo aparece nas opções de novas solicitações e lembretes."
                  : "Cliente inativo fica oculto nas novas solicitações, mas mantém o histórico."}
              </p>
              <button type="submit" className="btn btn-secondary btn-sm shrink-0">
                {client.ativo ? "Inativar" : "Reativar"}
              </button>
            </form>
          </section>

          <section className="card p-5">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <ClipboardList className="h-4 w-4 text-indigo-600" />
              Últimas solicitações
            </h2>
            {requests.length === 0 ? (
              <p className="mt-3 text-sm text-slate-400">Nenhuma solicitação para este cliente ainda.</p>
            ) : (
              <ul className="mt-3 space-y-2">
                {requests.map((item) => (
                  <li key={item.id}>
                    <Link
                      href={`/solicitacoes/${item.id}`}
                      className="block rounded-xl border border-slate-200/80 p-3 transition-colors hover:border-indigo-200 hover:bg-indigo-50/40"
                    >
                      <p className="text-sm font-medium text-slate-900">
                        <span className="mr-1.5 font-mono text-xs font-semibold text-slate-400">
                          {requestNumber(item.numero)}
                        </span>
                        {item.titulo}
                      </p>
                      <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <StatusBadge status={item.status} />
                        {item.proximo_retorno_em ? (
                          <span>Próximo: {formatSmartDateTime(item.proximo_retorno_em)}</span>
                        ) : null}
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="card flex items-center gap-3 p-5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <Bell className="h-5 w-5" />
            </span>
            <div>
              <p className="text-2xl font-semibold tracking-tight text-slate-900">{pendingReminders}</p>
              <p className="text-xs text-slate-500">lembrete(s) pendente(s) para este cliente</p>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
