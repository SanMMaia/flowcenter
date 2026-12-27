import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  Bell,
  Building2,
  CalendarClock,
  CheckSquare,
  ClipboardList,
  Hourglass,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import {
  OPEN_STATUSES,
  type ClickUpTaskRow,
  type ReminderWithRefs,
  type RequestStatus,
} from "@/lib/types";
import {
  firstName,
  formatSmartDateTime,
  relativeDay,
  requestNumber,
  todayLongLabel,
} from "@/lib/format";
import { QuickReminderForm } from "@/components/quick-reminder-form";
import { ReminderItem } from "@/components/reminder-item";
import { StatusBadge } from "@/components/badges";
import { cn } from "@/lib/utils";
import { one, type MaybeArray } from "@/lib/relations";

export const metadata = { title: "Hoje" };

const STALE_DAYS = 3;

type DueReturn = {
  id: string;
  numero: number;
  titulo: string;
  status: RequestStatus;
  proximo_retorno_em: string;
  clientes: { nome: string } | null;
};

type StaleRequest = {
  id: string;
  numero: number;
  titulo: string;
  status: RequestStatus;
  ultimo_retorno_em: string | null;
  created_at: string;
  clientes: { nome: string } | null;
};

function daysSince(iso: string): number {
  return Math.max(1, Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000));
}

function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone,
}: {
  label: string;
  value: number | string;
  hint: string;
  icon: React.ComponentType<{ className?: string }>;
  tone: "indigo" | "amber" | "sky" | "violet";
}) {
  const tones: Record<typeof tone, string> = {
    indigo: "bg-indigo-50 text-indigo-600",
    amber: "bg-amber-50 text-amber-600",
    sky: "bg-sky-50 text-sky-600",
    violet: "bg-violet-50 text-violet-600",
  };
  return (
    <div className="card flex items-start gap-4 p-4 sm:p-5">
      <span className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-xl", tones[tone])}>
        <Icon className="h-5 w-5" />
      </span>
      <div className="min-w-0">
        <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase">{label}</p>
        <p className="mt-0.5 text-2xl font-semibold tracking-tight text-slate-900">{value}</p>
        <p className="mt-0.5 truncate text-xs text-slate-500">{hint}</p>
      </div>
    </div>
  );
}

function SectionHeader({
  icon: Icon,
  title,
  count,
  href,
  hrefLabel,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  count?: number;
  href?: string;
  hrefLabel?: string;
}) {
  return (
    <div className="mb-4 flex items-center justify-between gap-3">
      <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
        <Icon className="h-4 w-4 text-indigo-600" />
        {title}
        {typeof count === "number" && count > 0 ? (
          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
            {count}
          </span>
        ) : null}
      </h2>
      {href ? (
        <Link href={href} className="link inline-flex items-center gap-1 text-xs font-medium">
          {hrefLabel ?? "Ver todos"}
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      ) : null}
    </div>
  );
}

function EmptyLine({ children }: { children: React.ReactNode }) {
  return <p className="rounded-xl border border-dashed border-slate-200 px-4 py-6 text-center text-sm text-slate-400">{children}</p>;
}

function ReturnRow({ item, overdue }: { item: DueReturn; overdue?: boolean }) {
  return (
    <Link
      href={`/solicitacoes/${item.id}`}
      className="group flex items-start justify-between gap-3 rounded-xl border border-slate-200/80 p-3 transition-colors hover:border-indigo-200 hover:bg-indigo-50/40"
    >
      <div className="min-w-0 space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-xs font-semibold text-slate-400">{requestNumber(item.numero)}</span>
          <p className="truncate text-sm font-medium text-slate-900 group-hover:text-indigo-700">{item.titulo}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
          <StatusBadge status={item.status} />
          {item.clientes?.nome ? (
            <span className="inline-flex items-center gap-1">
              <Building2 className="h-3 w-3" />
              {item.clientes.nome}
            </span>
          ) : null}
        </div>
      </div>
      <span
        className={cn(
          "inline-flex shrink-0 items-center gap-1 text-xs font-semibold",
          overdue ? "text-rose-600" : "text-amber-600",
        )}
      >
        <CalendarClock className="h-3.5 w-3.5" />
        {formatSmartDateTime(item.proximo_retorno_em)}
      </span>
    </Link>
  );
}

export default async function HojePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const [profileRes, clientsRes, remindersRes, returnsRes, openCountRes, openListRes, tasksRes] =
    await Promise.all([
      supabase.from("profiles").select("nome").eq("id", user.id).maybeSingle(),
      supabase.from("clients").select("id, nome").eq("ativo", true).order("nome"),
      supabase
        .from("reminders")
        .select("*, clientes(nome), requests(id, numero, titulo)")
        .eq("status", "pendente")
        .order("lembrar_em", { ascending: true, nullsFirst: false }),
      supabase
        .from("requests")
        .select("id, numero, titulo, status, proximo_retorno_em, clientes(nome)")
        .not("proximo_retorno_em", "is", null)
        .in("status", OPEN_STATUSES)
        .order("proximo_retorno_em", { ascending: true }),
      supabase.from("requests").select("id", { count: "exact", head: true }).in("status", OPEN_STATUSES),
      supabase
        .from("requests")
        .select("id, numero, titulo, status, ultimo_retorno_em, created_at, proximo_retorno_em, clientes(nome)")
        .in("status", OPEN_STATUSES)
        .order("created_at", { ascending: true })
        .limit(100),
      supabase
        .from("clickup_tasks")
        .select("task_id, nome, status_nome, list_id, url")
        .eq("mudou_desde_ultima_sync", true)
        .order("atualizado_em", { ascending: false })
        .limit(5),
    ]);

  const profileName = (profileRes.data?.nome as string | undefined) ?? "";
  const clients = (clientsRes.data ?? []) as { id: string; nome: string }[];
  const pendingReminders = (
    (remindersRes.data ?? []) as unknown as (Omit<ReminderWithRefs, "clientes"> & {
      clientes: MaybeArray<{ nome: string }>;
    })[]
  ).map((r) => ({ ...r, clientes: one(r.clientes) })) as ReminderWithRefs[];
  const dueReminders = pendingReminders.filter(
    (r) => r.lembrar_em && relativeDay(r.lembrar_em) !== "upcoming",
  );
  type RawReturn = Omit<DueReturn, "clientes"> & { clientes: MaybeArray<{ nome: string }> };
  const returns = ((returnsRes.data ?? []) as unknown as RawReturn[]).map((r) => ({
    ...r,
    clientes: one(r.clientes),
  })) as DueReturn[];
  const returnsOverdue = returns.filter((r) => relativeDay(r.proximo_retorno_em) === "overdue");
  const returnsToday = returns.filter((r) => relativeDay(r.proximo_retorno_em) === "today");
  const returnsUpcoming = returns.filter((r) => relativeDay(r.proximo_retorno_em) === "upcoming").slice(0, 5);
  const openCount = openCountRes.count ?? 0;
  type RawStale = Omit<StaleRequest, "clientes"> & {
    proximo_retorno_em?: string | null;
    clientes: MaybeArray<{ nome: string }>;
  };
  const staleRequests = ((openListRes.data ?? []) as unknown as RawStale[])
    .map((r) => ({ ...r, clientes: one(r.clientes) }))
    .filter((r) => !r.proximo_retorno_em && daysSince(r.ultimo_retorno_em ?? r.created_at) >= STALE_DAYS)
    .sort((a, b) => new Date(a.ultimo_retorno_em ?? a.created_at).getTime() - new Date(b.ultimo_retorno_em ?? b.created_at).getTime())
    .slice(0, 5);
  const changedTasks = (tasksRes.data ?? []) as ClickUpTaskRow[];
  const returnsDueCount = returnsOverdue.length + returnsToday.length;

  return (
    <div className="space-y-8">
      <header className="space-y-1">
        <p className="text-sm font-medium text-indigo-600 first-letter:uppercase">{todayLongLabel()}</p>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
          Olá, {firstName(profileName) || "time"} 👋
        </h1>
        <p className="text-sm text-slate-500">Esta é a sua central de atendimentos e retornos de hoje.</p>
      </header>

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Retornos de hoje"
          value={returnsDueCount}
          hint={returnsOverdue.length > 0 ? `${returnsOverdue.length} atrasado(s)` : "Nenhum atrasado"}
          icon={CalendarClock}
          tone="amber"
        />
        <StatCard
          label="Lembretes vencendo"
          value={dueReminders.length}
          hint={`${pendingReminders.length} pendente(s) no total`}
          icon={Bell}
          tone="indigo"
        />
        <StatCard
          label="Solicitações abertas"
          value={openCount}
          hint={staleRequests.length > 0 ? `${staleRequests.length} sem retorno há ${STALE_DAYS}+ dias` : "Todas em andamento"}
          icon={ClipboardList}
          tone="sky"
        />
        <StatCard
          label="Tarefas ClickUp alteradas"
          value={changedTasks.length}
          hint={changedTasks.length > 0 ? "Mudaram desde a última sincronização" : "Nenhuma mudança pendente"}
          icon={CheckSquare}
          tone="violet"
        />
      </section>

      <QuickReminderForm clients={clients} />

      <div className="grid items-start gap-6 xl:grid-cols-2">
        <section className="card p-5">
          <SectionHeader
            icon={CalendarClock}
            title="Retornos para hoje e atrasados"
            count={returnsDueCount}
            href="/solicitacoes"
            hrefLabel="Solicitações"
          />

          {returnsDueCount === 0 ? (
            <EmptyLine>Nenhum retorno agendado para hoje. Tudo em dia por aqui.</EmptyLine>
          ) : (
            <div className="space-y-4">
              {returnsOverdue.length > 0 ? (
                <div className="space-y-2">
                  <p className="flex items-center gap-2 text-xs font-semibold tracking-wider text-rose-600 uppercase">
                    <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
                    Atrasados
                  </p>
                  <div className="space-y-2">
                    {returnsOverdue.map((item) => (
                      <ReturnRow key={item.id} item={item} overdue />
                    ))}
                  </div>
                </div>
              ) : null}

              {returnsToday.length > 0 ? (
                <div className="space-y-2">
                  <p className="flex items-center gap-2 text-xs font-semibold tracking-wider text-amber-600 uppercase">
                    <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                    Hoje
                  </p>
                  <div className="space-y-2">
                    {returnsToday.map((item) => (
                      <ReturnRow key={item.id} item={item} />
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          )}

          {returnsUpcoming.length > 0 ? (
            <div className="mt-5 space-y-2 border-t border-slate-100 pt-4">
              <p className="text-xs font-semibold tracking-wider text-slate-400 uppercase">Próximos</p>
              <div className="space-y-2">
                {returnsUpcoming.map((item) => (
                  <Link
                    key={item.id}
                    href={`/solicitacoes/${item.id}`}
                    className="flex items-center justify-between gap-3 rounded-lg px-1 py-1.5 text-xs hover:bg-slate-50"
                  >
                    <span className="truncate text-slate-600">
                      <span className="mr-1.5 font-mono font-semibold text-slate-400">{requestNumber(item.numero)}</span>
                      {item.titulo}
                    </span>
                    <span className="shrink-0 font-medium text-slate-500">{formatSmartDateTime(item.proximo_retorno_em)}</span>
                  </Link>
                ))}
              </div>
            </div>
          ) : null}
        </section>

        <div className="space-y-6">
          <section className="card p-5">
            <SectionHeader
              icon={Bell}
              title="Lembretes para hoje e atrasados"
              count={dueReminders.length}
              href="/lembretes"
            />
            {dueReminders.length === 0 ? (
              <EmptyLine>Nenhum lembrete vencendo. Use a captura rápida acima quando surgir algo.</EmptyLine>
            ) : (
              <ul className="space-y-3">
                {dueReminders.slice(0, 4).map((reminder) => (
                  <ReminderItem key={reminder.id} reminder={reminder} />
                ))}
              </ul>
            )}
            {dueReminders.length > 4 ? (
              <Link href="/lembretes" className="link mt-3 inline-flex items-center gap-1 text-xs font-medium">
                Ver os {dueReminders.length} lembretes
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            ) : null}
          </section>

          <section className="card p-5">
            <SectionHeader
              icon={Hourglass}
              title={`Paradas há ${STALE_DAYS}+ dias`}
              count={staleRequests.length}
            />
            {staleRequests.length === 0 ? (
              <EmptyLine>Nenhuma solicitação esquecida. Bom trabalho!</EmptyLine>
            ) : (
              <div className="space-y-2">
                {staleRequests.map((item) => (
                  <Link
                    key={item.id}
                    href={`/solicitacoes/${item.id}`}
                    className="group flex items-center justify-between gap-3 rounded-xl border border-slate-200/80 p-3 transition-colors hover:border-indigo-200 hover:bg-indigo-50/40"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-semibold text-slate-400">{requestNumber(item.numero)}</span>
                        <p className="truncate text-sm font-medium text-slate-900 group-hover:text-indigo-700">{item.titulo}</p>
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <StatusBadge status={item.status} />
                        {item.clientes?.nome ? <span>{item.clientes.nome}</span> : null}
                      </div>
                    </div>
                    <span className="shrink-0 text-xs font-medium text-slate-500">
                      {daysSince(item.ultimo_retorno_em ?? item.created_at)} dias
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </section>

          <section className="card p-5">
            <SectionHeader icon={CheckSquare} title="Tarefas do ClickUp que mudaram" href="/tarefas" hrefLabel="Abrir tarefas" />
            {changedTasks.length === 0 ? (
              <EmptyLine>
                Nada novo do ClickUp por enquanto. A sincronização das listas monitoradas entra na Fase 2.
              </EmptyLine>
            ) : (
              <ul className="space-y-2">
                {changedTasks.map((task) => (
                  <li key={task.task_id}>
                    <a
                      href={task.url ?? "#"}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/80 p-3 hover:border-indigo-200 hover:bg-indigo-50/40"
                    >
                      <span className="truncate text-sm font-medium text-slate-900">{task.nome}</span>
                      <span className="shrink-0 text-xs font-medium text-slate-500">{task.status_nome ?? "—"}</span>
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
