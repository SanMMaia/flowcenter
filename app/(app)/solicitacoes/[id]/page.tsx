import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  Building2,
  CalendarClock,
  CheckCircle2,
  Clock,
  ExternalLink,
  MessageSquareText,
  SquareArrowOutUpRight,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import {
  OPEN_STATUSES,
  REQUEST_STATUSES,
  optionsOf,
  type RequestReturnRow,
  type RequestWithRefs,
} from "@/lib/types";
import {
  clearNextReturnAction,
  updateRequestAssigneeAction,
  updateRequestStatusAction,
} from "@/lib/actions/requests";
import {
  ORIGIN_DOT_STYLES,
  OriginBadge,
  PriorityBadge,
  StatusBadge,
  TypeBadge,
} from "@/components/badges";
import { ReturnForm } from "@/components/return-form";
import { QuickReminderForm } from "@/components/quick-reminder-form";
import {
  formatDateTime,
  formatSmartDateTime,
  relativeDay,
  requestNumber,
} from "@/lib/format";
import { cn } from "@/lib/utils";
import { one, type MaybeArray } from "@/lib/relations";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function SolicitacaoDetailPage({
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

  const [requestRes, returnsRes, profilesRes] = await Promise.all([
    supabase
      .from("requests")
      .select("*, clientes(id, nome), responsavel:profiles!requests_responsavel_fkey(id, nome)")
      .eq("id", id)
      .maybeSingle(),
    supabase
      .from("request_returns")
      .select("*, autor:profiles!request_returns_autor_fkey(nome)")
      .eq("request_id", id)
      .order("ocorrido_em", { ascending: false }),
    supabase.from("profiles").select("id, nome").eq("ativo", true).order("nome"),
  ]);

  const rawRequest = requestRes.data as (Omit<RequestWithRefs, "clientes" | "responsavel"> & {
    clientes: MaybeArray<{ id?: string; nome: string }>;
    responsavel: MaybeArray<{ nome: string }>;
  }) | null;
  if (!rawRequest) notFound();
  const request: RequestWithRefs = {
    ...rawRequest,
    clientes: one(rawRequest.clientes),
    responsavel: one(rawRequest.responsavel),
  };

  const rawReturns = (returnsRes.data ?? []) as unknown as (Omit<RequestReturnRow, "autor"> & {
    autor: MaybeArray<{ nome: string }>;
  })[];
  const returns: RequestReturnRow[] = rawReturns.map((r) => ({
    ...r,
    autor: one(r.autor),
  }));
  const profiles = (profilesRes.data ?? []) as { id: string; nome: string }[];

  const isOpen = OPEN_STATUSES.includes(request.status);
  const nextRel = request.proximo_retorno_em ? relativeDay(request.proximo_retorno_em) : null;

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/solicitacoes"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 transition-colors hover:text-slate-800"
        >
          <ArrowLeft className="h-4 w-4" />
          Voltar para solicitações
        </Link>
      </div>

      <header className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-xs font-semibold text-slate-600">
            {requestNumber(request.numero)}
          </span>
          <StatusBadge status={request.status} />
          <TypeBadge type={request.tipo} />
          <PriorityBadge priority={request.prioridade} />
        </div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">{request.titulo}</h1>
      </header>

      {isOpen && nextRel === "overdue" && request.proximo_retorno_em ? (
        <div className="flex items-center gap-2 rounded-xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700 ring-1 ring-rose-200">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          Retorno atrasado — agendado para {formatSmartDateTime(request.proximo_retorno_em)}.
        </div>
      ) : null}

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        {/* Coluna principal */}
        <div className="space-y-6">
          <section className="card p-5">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <MessageSquareText className="h-4 w-4 text-indigo-600" />
              Descrição
            </h2>
            {request.descricao ? (
              <p className="mt-3 text-sm leading-relaxed whitespace-pre-line text-slate-700">
                {request.descricao}
              </p>
            ) : (
              <p className="mt-3 text-sm text-slate-400">Sem descrição registrada.</p>
            )}
          </section>

          <ReturnForm
            requestId={request.id}
            currentStatus={request.status}
            hasNextReturn={Boolean(request.proximo_retorno_em)}
          />

          <section className="card p-5">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <Clock className="h-4 w-4 text-indigo-600" />
              Histórico de retornos
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                {returns.length}
              </span>
            </h2>

            {returns.length === 0 ? (
              <p className="mt-4 rounded-xl border border-dashed border-slate-200 px-4 py-8 text-center text-sm text-slate-400">
                Nenhum retorno registrado ainda. Use o formulário acima para registrar o primeiro contato.
              </p>
            ) : (
              <ol className="relative mt-5 space-y-6 border-l border-slate-200 pl-6">
                {returns.map((item) => (
                  <li key={item.id} className="relative">
                    <span
                      className={cn(
                        "absolute top-1.5 -left-[30px] h-3 w-3 rounded-full ring-4 ring-white",
                        ORIGIN_DOT_STYLES[item.origem],
                      )}
                    />
                    <div className="flex flex-wrap items-center gap-2">
                      <OriginBadge origin={item.origem} />
                      <span className="text-xs font-medium text-slate-500">
                        {formatDateTime(item.ocorrido_em)}
                      </span>
                      {item.autor?.nome ? (
                        <span className="text-xs text-slate-400">por {item.autor.nome}</span>
                      ) : null}
                    </div>
                    <p className="mt-1.5 text-sm leading-relaxed whitespace-pre-line text-slate-700">
                      {item.conteudo}
                    </p>
                  </li>
                ))}
              </ol>
            )}
          </section>
        </div>

        {/* Coluna lateral */}
        <aside className="space-y-5">
          <section className="card space-y-5 p-5">
            <h2 className="text-sm font-semibold text-slate-900">Detalhes</h2>

            <dl className="space-y-3 text-sm">
              <div className="flex items-start justify-between gap-3">
                <dt className="flex items-center gap-1.5 text-slate-500">
                  <Building2 className="h-3.5 w-3.5" />
                  Cliente
                </dt>
                <dd className="text-right font-medium text-slate-800">
                  {request.clientes?.nome ?? <span className="text-slate-400">—</span>}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-3">
                <dt className="text-slate-500">Módulo</dt>
                <dd className="text-right font-medium text-slate-800">
                  {request.modulo ?? <span className="text-slate-400">—</span>}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-3">
                <dt className="text-slate-500">Criada em</dt>
                <dd className="text-right font-medium text-slate-800">
                  {formatDateTime(request.created_at)}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-3">
                <dt className="text-slate-500">Último retorno</dt>
                <dd className="text-right font-medium text-slate-800">
                  {request.ultimo_retorno_em ? formatSmartDateTime(request.ultimo_retorno_em) : "—"}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-3">
                <dt className="flex items-center gap-1.5 text-slate-500">
                  <CalendarClock className="h-3.5 w-3.5" />
                  Próximo retorno
                </dt>
                <dd className="text-right font-medium">
                  {request.proximo_retorno_em ? (
                    <span
                      className={cn(
                        nextRel === "overdue" && "text-rose-600",
                        nextRel === "today" && "text-amber-600",
                        nextRel === "upcoming" && "text-slate-800",
                      )}
                    >
                      {formatSmartDateTime(request.proximo_retorno_em)}
                    </span>
                  ) : (
                    <span className="text-slate-400">—</span>
                  )}
                </dd>
              </div>
              {request.resolvido_em ? (
                <div className="flex items-start justify-between gap-3">
                  <dt className="text-slate-500">Resolvida em</dt>
                  <dd className="text-right font-medium text-emerald-700">
                    {formatDateTime(request.resolvido_em)}
                  </dd>
                </div>
              ) : null}
            </dl>

            {request.proximo_retorno_em && isOpen ? (
              <form action={clearNextReturnAction}>
                <input type="hidden" name="request_id" value={request.id} />
                <button type="submit" className="btn btn-ghost btn-sm w-full">
                  Limpar próximo retorno
                </button>
              </form>
            ) : null}

            <div className="space-y-2 border-t border-slate-100 pt-4">
              <span className="label">Responsável</span>
              <form action={updateRequestAssigneeAction} className="flex gap-2">
                <input type="hidden" name="request_id" value={request.id} />
                <select
                  name="responsavel_id"
                  defaultValue={request.responsavel_id ?? ""}
                  aria-label="Responsável"
                  className="input"
                >
                  <option value="">Sem responsável</option>
                  {profiles.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.nome}
                    </option>
                  ))}
                </select>
                <button type="submit" className="btn btn-secondary btn-sm shrink-0">
                  Salvar
                </button>
              </form>
            </div>

            <div className="space-y-2 border-t border-slate-100 pt-4">
              <span className="label">Status</span>
              <form action={updateRequestStatusAction} className="flex gap-2">
                <input type="hidden" name="request_id" value={request.id} />
                <select name="status" defaultValue={request.status} aria-label="Status" className="input">
                  {optionsOf(REQUEST_STATUSES).map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
                <button type="submit" className="btn btn-secondary btn-sm shrink-0">
                  Salvar
                </button>
              </form>
            </div>
          </section>

          <section className="card space-y-3 p-5">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <SquareArrowOutUpRight className="h-4 w-4 text-indigo-600" />
              ClickUp
            </h2>
            {request.clickup_url ? (
              <a
                href={request.clickup_url}
                target="_blank"
                rel="noreferrer"
                className="btn btn-secondary w-full"
              >
                <ExternalLink className="h-4 w-4" />
                Abrir tarefa no ClickUp
              </a>
            ) : (
              <>
                <p className="text-xs leading-relaxed text-slate-500">
                  Esta solicitação ainda não tem uma tarefa vinculada. A criação da tarefa com os
                  campos <strong>Clientes x Produtos</strong> e <strong>Produtos</strong> entra na
                  Fase 2, após configurar a integração.
                </p>
                <button
                  type="button"
                  disabled
                  className="btn btn-secondary w-full"
                  title="Disponível após configurar a integração com o ClickUp (Fase 2)"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  Converter em tarefa do ClickUp
                </button>
              </>
            )}
          </section>

          <QuickReminderForm requestId={request.id} />
        </aside>
      </div>
    </div>
  );
}
