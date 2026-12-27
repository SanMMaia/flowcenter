import Link from "next/link";
import { Archive, CalendarClock, Check, Clock, RotateCcw, SquareArrowOutUpRight } from "lucide-react";
import {
  archiveReminderAction,
  completeReminderAction,
  reopenReminderAction,
  snoozeReminderAction,
} from "@/lib/actions/reminders";
import { ReminderStatusBadge } from "@/components/badges";
import { formatSmartDateTime, relativeDay, requestNumber } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { ReminderWithRefs } from "@/lib/types";

export function ReminderItem({ reminder }: { reminder: ReminderWithRefs }) {
  const closed =
    reminder.status === "concluido" ||
    reminder.status === "convertido" ||
    reminder.status === "arquivado";
  const rel =
    reminder.lembrar_em && reminder.status === "pendente"
      ? relativeDay(reminder.lembrar_em)
      : null;

  return (
    <li className="card p-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <p
              className={cn(
                "text-sm font-medium text-slate-900",
                closed && "text-slate-400 line-through",
              )}
            >
              {reminder.titulo}
            </p>
            <ReminderStatusBadge status={reminder.status} />
          </div>

          {reminder.notas ? (
            <p className="text-sm whitespace-pre-line text-slate-600">{reminder.notas}</p>
          ) : null}

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
            {reminder.lembrar_em ? (
              <span
                className={cn(
                  "inline-flex items-center gap-1 font-medium",
                  rel === "overdue" && "text-rose-600",
                  rel === "today" && "text-amber-600",
                )}
              >
                <CalendarClock className="h-3.5 w-3.5" />
                {formatSmartDateTime(reminder.lembrar_em)}
                {rel === "overdue" ? " · atrasado" : rel === "today" ? " · hoje" : ""}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" />
                Sem data
              </span>
            )}
            {reminder.clientes?.nome ? <span>{reminder.clientes.nome}</span> : null}
            {reminder.requests ? (
              <Link
                href={`/solicitacoes/${reminder.requests.id}`}
                className="link font-medium"
              >
                {requestNumber(reminder.requests.numero)}
              </Link>
            ) : null}
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-1.5">
          {reminder.status === "pendente" ? (
            <>
              <form action={completeReminderAction}>
                <input type="hidden" name="id" value={reminder.id} />
                <button
                  type="submit"
                  className="btn btn-secondary btn-sm"
                  title="Marcar como concluído"
                >
                  <Check className="h-3.5 w-3.5" />
                  Concluir
                </button>
              </form>
              <form action={snoozeReminderAction}>
                <input type="hidden" name="id" value={reminder.id} />
                <input type="hidden" name="days" value="1" />
                <button type="submit" className="btn btn-ghost btn-sm" title="Adiar 1 dia">
                  +1 dia
                </button>
              </form>
              <form action={snoozeReminderAction}>
                <input type="hidden" name="id" value={reminder.id} />
                <input type="hidden" name="days" value="7" />
                <button type="submit" className="btn btn-ghost btn-sm" title="Adiar 1 semana">
                  +1 sem
                </button>
              </form>
              <form action={archiveReminderAction}>
                <input type="hidden" name="id" value={reminder.id} />
                <button type="submit" className="btn btn-ghost btn-sm" title="Arquivar">
                  <Archive className="h-3.5 w-3.5" />
                </button>
              </form>
            </>
          ) : null}

          {reminder.status === "concluido" || reminder.status === "arquivado" ? (
            <form action={reopenReminderAction}>
              <input type="hidden" name="id" value={reminder.id} />
              <button type="submit" className="btn btn-secondary btn-sm">
                <RotateCcw className="h-3.5 w-3.5" />
                Reabrir
              </button>
            </form>
          ) : null}

          {reminder.status === "pendente" || reminder.status === "concluido" ? (
            <button
              type="button"
              disabled
              className="btn btn-secondary btn-sm"
              title="Converter em tarefa do ClickUp — disponível após configurar a integração (Fase 2)"
            >
              <SquareArrowOutUpRight className="h-3.5 w-3.5" />
              Converter
            </button>
          ) : null}
        </div>
      </div>
    </li>
  );
}
