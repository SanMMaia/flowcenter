import { cn } from "@/lib/utils";
import {
  PRIORITIES,
  REMINDER_STATUSES,
  REQUEST_STATUSES,
  REQUEST_TYPES,
  RETURN_ORIGINS,
  type Priority,
  type ReminderStatus,
  type RequestStatus,
  type RequestType,
  type ReturnOrigin,
} from "@/lib/types";

const STATUS_STYLES: Record<RequestStatus, string> = {
  novo: "bg-slate-100 text-slate-700 ring-slate-200",
  em_analise: "bg-sky-50 text-sky-700 ring-sky-200",
  aguardando_dev: "bg-violet-50 text-violet-700 ring-violet-200",
  em_desenvolvimento: "bg-indigo-50 text-indigo-700 ring-indigo-200",
  aguardando_cliente: "bg-amber-50 text-amber-800 ring-amber-200",
  resolvido: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  cancelado: "bg-zinc-100 text-zinc-500 ring-zinc-200",
};

const PRIORITY_STYLES: Record<Priority, string> = {
  urgente: "bg-rose-50 text-rose-700 ring-rose-200",
  alta: "bg-orange-50 text-orange-700 ring-orange-200",
  normal: "bg-slate-100 text-slate-600 ring-slate-200",
  baixa: "bg-zinc-50 text-zinc-500 ring-zinc-200",
};

const TYPE_STYLES: Record<RequestType, string> = {
  correcao: "bg-rose-50 text-rose-700 ring-rose-200",
  novo_recurso: "bg-sky-50 text-sky-700 ring-sky-200",
  duvida: "bg-slate-100 text-slate-700 ring-slate-200",
  melhoria: "bg-teal-50 text-teal-700 ring-teal-200",
  outro: "bg-zinc-100 text-zinc-600 ring-zinc-200",
};

const ORIGIN_STYLES: Record<ReturnOrigin, string> = {
  cliente: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  dev: "bg-violet-50 text-violet-700 ring-violet-200",
  suporte: "bg-indigo-50 text-indigo-700 ring-indigo-200",
  sistema: "bg-slate-100 text-slate-600 ring-slate-200",
};

export const ORIGIN_DOT_STYLES: Record<ReturnOrigin, string> = {
  cliente: "bg-emerald-500",
  dev: "bg-violet-500",
  suporte: "bg-indigo-500",
  sistema: "bg-slate-400",
};

const REMINDER_STYLES: Record<ReminderStatus, string> = {
  pendente: "bg-slate-100 text-slate-700 ring-slate-200",
  concluido: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  convertido: "bg-indigo-50 text-indigo-700 ring-indigo-200",
  arquivado: "bg-zinc-100 text-zinc-500 ring-zinc-200",
};

function Chip({ className, children }: { className: string; children: React.ReactNode }) {
  return <span className={cn("chip ring-1 ring-inset", className)}>{children}</span>;
}

export function StatusBadge({ status }: { status: RequestStatus }) {
  return <Chip className={STATUS_STYLES[status]}>{REQUEST_STATUSES[status]}</Chip>;
}

export function PriorityBadge({ priority }: { priority: Priority }) {
  return <Chip className={PRIORITY_STYLES[priority]}>{PRIORITIES[priority]}</Chip>;
}

export function TypeBadge({ type }: { type: RequestType }) {
  return <Chip className={TYPE_STYLES[type]}>{REQUEST_TYPES[type]}</Chip>;
}

export function OriginBadge({ origin }: { origin: ReturnOrigin }) {
  return <Chip className={ORIGIN_STYLES[origin]}>{RETURN_ORIGINS[origin]}</Chip>;
}

export function ReminderStatusBadge({ status }: { status: ReminderStatus }) {
  return <Chip className={REMINDER_STYLES[status]}>{REMINDER_STATUSES[status]}</Chip>;
}
