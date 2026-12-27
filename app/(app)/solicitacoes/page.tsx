import Link from "next/link";
import { redirect } from "next/navigation";
import { CalendarClock, ChevronRight, ClipboardList, Search } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import {
  OPEN_STATUSES,
  REQUEST_STATUSES,
  REQUEST_TYPES,
  optionsOf,
  type RequestStatus,
  type RequestWithRefs,
} from "@/lib/types";
import { PriorityBadge, StatusBadge, TypeBadge } from "@/components/badges";
import { NewRequestForm } from "@/components/new-request-form";
import { formatSmartDateTime, relativeDay, requestNumber } from "@/lib/format";
import { cn } from "@/lib/utils";
import { one, type MaybeArray } from "@/lib/relations";

export const metadata = { title: "Solicitações" };

const STATUS_VALUES = optionsOf(REQUEST_STATUSES);
const TYPE_VALUES = optionsOf(REQUEST_TYPES);

export default async function SolicitacoesPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; tipo?: string; cliente?: string; q?: string }>;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const params = await searchParams;
  const status = params.status && (params.status === "abertas" || params.status === "todas" || params.status in REQUEST_STATUSES) ? params.status : "abertas";
  const tipo = params.tipo && params.tipo in REQUEST_TYPES ? params.tipo : "";
  const cliente = params.cliente ?? "";
  const busca = (params.q ?? "").trim();

  let query = supabase
    .from("requests")
    .select(
      "id, numero, titulo, tipo, prioridade, status, proximo_retorno_em, ultimo_retorno_em, created_at, clientes(nome), responsavel:profiles!requests_responsavel_fkey(nome)",
    )
    .order("created_at", { ascending: false })
    .limit(200);

  if (status === "abertas") query = query.in("status", OPEN_STATUSES);
  else if (status !== "todas") query = query.eq("status", status as RequestStatus);
  if (tipo) query = query.eq("tipo", tipo);
  if (cliente) query = query.eq("client_id", cliente);
  if (busca) query = query.ilike("titulo", `%${busca.replace(/[%_,()]/g, " ")}%`);

  const [requestsRes, clientsRes, profilesRes] = await Promise.all([
    query,
    supabase.from("clients").select("id, nome").eq("ativo", true).order("nome"),
    supabase.from("profiles").select("id, nome").eq("ativo", true).order("nome"),
  ]);

  type RawRequest = Omit<RequestWithRefs, "clientes" | "responsavel"> & {
    clientes: MaybeArray<{ id?: string; nome: string }>;
    responsavel: MaybeArray<{ nome: string }>;
  };
  const requests = ((requestsRes.data ?? []) as unknown as RawRequest[]).map((r) => ({
    ...r,
    clientes: one(r.clientes),
    responsavel: one(r.responsavel),
  })) as RequestWithRefs[];
  const clients = (clientsRes.data ?? []) as { id: string; nome: string }[];
  const profiles = (profilesRes.data ?? []) as { id: string; nome: string }[];

  const hasFilters = Boolean(tipo || cliente || busca || (status !== "abertas" && status !== "todas"));

  return (
    <div className="space-y-7">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Solicitações</h1>
          <p className="text-sm text-slate-500">
            Cada atendimento com seu histórico de retornos e vínculo com o ClickUp.
          </p>
        </div>
        <NewRequestForm clients={clients} profiles={profiles} />
      </header>

      <form method="get" className="card grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-[1fr_170px_170px_190px_auto] lg:items-end">
        <div>
          <label htmlFor="q" className="label">
            Buscar
          </label>
          <input
            id="q"
            name="q"
            defaultValue={busca}
            className="input"
            placeholder="Título da solicitação..."
          />
        </div>
        <div>
          <label htmlFor="status" className="label">
            Status
          </label>
          <select id="status" name="status" defaultValue={status} className="input">
            <option value="abertas">Abertas</option>
            <option value="todas">Todas</option>
            {STATUS_VALUES.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="tipo" className="label">
            Tipo
          </label>
          <select id="tipo" name="tipo" defaultValue={tipo} className="input">
            <option value="">Todos</option>
            {TYPE_VALUES.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="cliente" className="label">
            Cliente
          </label>
          <select id="cliente" name="cliente" defaultValue={cliente} className="input">
            <option value="">Todos</option>
            {clients.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nome}
              </option>
            ))}
          </select>
        </div>
        <div className="flex items-center gap-2">
          <button type="submit" className="btn btn-primary">
            <Search className="h-4 w-4" />
            Filtrar
          </button>
          {hasFilters ? (
            <Link href="/solicitacoes" className="btn btn-ghost">
              Limpar
            </Link>
          ) : null}
        </div>
      </form>

      {requests.length === 0 ? (
        <div className="card flex flex-col items-center gap-2 px-4 py-12 text-center">
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 text-slate-400">
            <ClipboardList className="h-5 w-5" />
          </span>
          <p className="text-sm text-slate-500">
            {hasFilters
              ? "Nenhuma solicitação encontrada com esses filtros."
              : "Nenhuma solicitação por aqui ainda. Clique em “Nova solicitação” para começar."}
          </p>
        </div>
      ) : (
        <ul className="space-y-3">
          {requests.map((item) => {
            const rel = item.proximo_retorno_em ? relativeDay(item.proximo_retorno_em) : null;
            const isClosed = item.status === "resolvido" || item.status === "cancelado";
            return (
              <li key={item.id}>
                <Link
                  href={`/solicitacoes/${item.id}`}
                  className="card group flex items-center gap-4 p-4 transition-colors hover:border-indigo-200 hover:bg-indigo-50/30"
                >
                  <span className="hidden w-20 shrink-0 font-mono text-xs font-semibold text-slate-400 sm:block">
                    {requestNumber(item.numero)}
                  </span>
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-slate-400 sm:hidden">
                        {requestNumber(item.numero)}
                      </span>
                      <p className="text-sm font-semibold text-slate-900 group-hover:text-indigo-700">
                        {item.titulo}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <StatusBadge status={item.status} />
                      <TypeBadge type={item.tipo} />
                      {item.prioridade !== "normal" ? <PriorityBadge priority={item.prioridade} /> : null}
                      {item.clientes?.nome ? (
                        <span className="text-xs text-slate-500">{item.clientes.nome}</span>
                      ) : null}
                      {item.responsavel?.nome ? (
                        <span className="text-xs text-slate-400">· {item.responsavel.nome}</span>
                      ) : null}
                    </div>
                  </div>
                  <div className="hidden shrink-0 text-right sm:block">
                    {item.proximo_retorno_em && !isClosed ? (
                      <span
                        className={cn(
                          "inline-flex items-center gap-1 text-xs font-semibold",
                          rel === "overdue" && "text-rose-600",
                          rel === "today" && "text-amber-600",
                          rel === "upcoming" && "text-slate-500",
                        )}
                      >
                        <CalendarClock className="h-3.5 w-3.5" />
                        {formatSmartDateTime(item.proximo_retorno_em)}
                      </span>
                    ) : (
                      <span className="text-xs text-slate-300">sem próximo retorno</span>
                    )}
                    <p className="mt-1 text-[11px] text-slate-400">
                      {item.ultimo_retorno_em
                        ? `Último retorno: ${formatSmartDateTime(item.ultimo_retorno_em)}`
                        : `Aberta em ${formatSmartDateTime(item.created_at)}`}
                    </p>
                  </div>
                  <ChevronRight className="h-4 w-4 shrink-0 text-slate-300 group-hover:text-indigo-500" />
                </Link>
              </li>
            );
          })}
        </ul>
      )}

      {requests.length > 0 ? (
        <p className="text-xs text-slate-400">
          {requests.length} solicitação(ões) exibida(s)
          {requests.length === 200 ? " · refine os filtros para ver mais" : ""}.
        </p>
      ) : null}
    </div>
  );
}
