import Link from "next/link";
import { redirect } from "next/navigation";
import { Bell } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { OPEN_STATUSES, type ReminderWithRefs } from "@/lib/types";
import { QuickReminderForm } from "@/components/quick-reminder-form";
import { ReminderItem } from "@/components/reminder-item";
import { spDateKey } from "@/lib/format";
import { cn } from "@/lib/utils";
import { one, type MaybeArray } from "@/lib/relations";

export const metadata = { title: "Lembretes" };

const TABS = [
  { key: "pendentes", label: "Pendentes" },
  { key: "hoje", label: "Hoje" },
  { key: "concluidos", label: "Concluídos" },
  { key: "convertidos", label: "Convertidos" },
  { key: "arquivados", label: "Arquivados" },
  { key: "todos", label: "Todos" },
] as const;

type TabKey = (typeof TABS)[number]["key"];

const EMPTY_MESSAGES: Record<TabKey, string> = {
  pendentes: "Nenhum lembrete pendente. Sua cabeça agradece.",
  hoje: "Nenhum lembrete agendado para hoje.",
  concluidos: "Nenhum lembrete concluído ainda.",
  convertidos: "Nenhum lembrete convertido em tarefa do ClickUp ainda.",
  arquivados: "Nenhum lembrete arquivado.",
  todos: "Você ainda não cadastrou lembretes. Use a captura rápida acima.",
};

export default async function LembretesPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { status: statusRaw } = await searchParams;
  const tab: TabKey = TABS.some((t) => t.key === statusRaw)
    ? (statusRaw as TabKey)
    : "pendentes";

  let query = supabase
    .from("reminders")
    .select("*, clientes(nome), requests(id, numero, titulo)")
    .order("lembrar_em", { ascending: true, nullsFirst: false })
    .order("created_at", { ascending: false })
    .limit(200);

  const today = spDateKey(new Date());
  if (tab === "pendentes") query = query.eq("status", "pendente");
  if (tab === "hoje") {
    query = query
      .eq("status", "pendente")
      .gte("lembrar_em", `${today}T00:00:00-03:00`)
      .lte("lembrar_em", `${today}T23:59:59-03:00`);
  }
  if (tab === "concluidos") query = query.eq("status", "concluido");
  if (tab === "convertidos") query = query.eq("status", "convertido");
  if (tab === "arquivados") query = query.eq("status", "arquivado");

  const [remindersRes, clientsRes, requestsRes] = await Promise.all([
    query,
    supabase.from("clients").select("id, nome").eq("ativo", true).order("nome"),
    supabase
      .from("requests")
      .select("id, numero, titulo")
      .in("status", OPEN_STATUSES)
      .order("created_at", { ascending: false })
      .limit(100),
  ]);

  type RawReminder = Omit<ReminderWithRefs, "clientes" | "requests"> & {
    clientes: MaybeArray<{ nome: string }>;
    requests: MaybeArray<{ id: string; numero: number; titulo: string }>;
  };
  const reminders = ((remindersRes.data ?? []) as unknown as RawReminder[]).map((r) => ({
    ...r,
    clientes: one(r.clientes),
    requests: one(r.requests),
  })) as ReminderWithRefs[];
  const clients = (clientsRes.data ?? []) as { id: string; nome: string }[];
  const requests = (requestsRes.data ?? []) as { id: string; numero: number; titulo: string }[];

  return (
    <div className="space-y-7">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Lembretes</h1>
        <p className="text-sm text-slate-500">
          Anote agora o que não pode esquecer. Adie com um toque e, na Fase 2, converta em tarefa do
          ClickUp.
        </p>
      </header>

      <QuickReminderForm clients={clients} requests={requests} />

      <div className="space-y-4">
        <nav className="flex flex-wrap gap-1.5">
          {TABS.map((t) => {
            const active = t.key === tab;
            return (
              <Link
                key={t.key}
                href={t.key === "pendentes" ? "/lembretes" : `/lembretes?status=${t.key}`}
                className={cn(
                  "rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors",
                  active
                    ? "bg-slate-900 text-white shadow-sm"
                    : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50",
                )}
              >
                {t.label}
              </Link>
            );
          })}
        </nav>

        {reminders.length === 0 ? (
          <div className="card flex flex-col items-center gap-2 px-4 py-12 text-center">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 text-slate-400">
              <Bell className="h-5 w-5" />
            </span>
            <p className="text-sm text-slate-500">{EMPTY_MESSAGES[tab]}</p>
          </div>
        ) : (
          <ul className="space-y-3">
            {reminders.map((reminder) => (
              <ReminderItem key={reminder.id} reminder={reminder} />
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
