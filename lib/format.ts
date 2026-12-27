export const SP_TZ = "America/Sao_Paulo";

/** Data no fuso de São Paulo no formato YYYY-MM-DD. */
export function spDateKey(value: Date | string = new Date()): string {
  const date = typeof value === "string" ? new Date(value) : value;
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: SP_TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

/** Hora no fuso de São Paulo no formato HH:mm. */
export function spTimeKey(value: Date | string = new Date()): string {
  const date = typeof value === "string" ? new Date(value) : value;
  return new Intl.DateTimeFormat("pt-BR", {
    timeZone: SP_TZ,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(date);
}

/** Valor para <input type="datetime-local"> correspondente a "agora" em São Paulo. */
export function toSaoPauloInputValue(value: Date | string = new Date()): string {
  const date = typeof value === "string" ? new Date(value) : value;
  return `${spDateKey(date)}T${spTimeKey(date)}`;
}

/** Valor para <input type="datetime-local"> a partir de um ISO do banco. */
export function isoToInputValue(iso: string | null | undefined): string {
  if (!iso) return "";
  return toSaoPauloInputValue(iso);
}

/**
 * Converte o valor de <input type="datetime-local"> (horário de parede em São Paulo)
 * para ISO em UTC. O Brasil não tem horário de verão desde 2019 (UTC-3 fixo).
 */
export function parseLocalInputToISO(
  value: FormDataEntryValue | string | null | undefined,
): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  const match = /^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})(?::\d{2})?/.exec(trimmed);
  if (!match) return null;
  const date = new Date(`${match[1]}T${match[2]}:00-03:00`);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

/** Data (YYYY-MM-DD) em São Paulo somando N dias, com hora padrão. */
export function spDatePlusDays(days: number, time = "09:00"): string {
  const today = spDateKey(new Date());
  const [year, month, day] = today.split("-").map(Number);
  const next = new Date(Date.UTC(year, month - 1, day + days));
  return `${next.toISOString().slice(0, 10)}T${time}`;
}

/** "ontem" | "hoje" | "amanha" | "futuro" comparando dias no fuso de São Paulo. */
export function relativeDay(iso: string): "overdue" | "today" | "upcoming" {
  const key = spDateKey(iso);
  const today = spDateKey(new Date());
  if (key < today) return "overdue";
  if (key === today) return "today";
  return "upcoming";
}

export function formatDate(iso: string | null | undefined): string {
  if (!iso) return "—";
  return new Intl.DateTimeFormat("pt-BR", {
    timeZone: SP_TZ,
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(new Date(iso));
}

export function formatDateTime(iso: string | null | undefined): string {
  if (!iso) return "—";
  return new Intl.DateTimeFormat("pt-BR", {
    timeZone: SP_TZ,
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(new Date(iso));
}

export function formatSmartDateTime(iso: string | null | undefined): string {
  if (!iso) return "—";
  const date = new Date(iso);
  const key = spDateKey(date);
  const today = spDateKey(new Date());
  const [y, m, d] = today.split("-").map(Number);
  const tomorrow = new Date(Date.UTC(y, m - 1, d + 1)).toISOString().slice(0, 10);
  const yesterday = new Date(Date.UTC(y, m - 1, d - 1)).toISOString().slice(0, 10);
  const time = spTimeKey(date);
  if (key === today) return `Hoje ${time}`;
  if (key === tomorrow) return `Amanhã ${time}`;
  if (key === yesterday) return `Ontem ${time}`;
  return `${formatDate(iso)} ${time}`;
}

/** "domingo, 27 de dezembro" */
export function todayLongLabel(): string {
  return new Intl.DateTimeFormat("pt-BR", {
    timeZone: SP_TZ,
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(new Date());
}

export function requestNumber(numero: number): string {
  return `AT-${String(numero).padStart(4, "0")}`;
}

export function firstName(nome: string | null | undefined): string {
  if (!nome) return "";
  return nome.trim().split(/\s+/)[0] ?? "";
}

export function isOverdue(iso: string | null | undefined): boolean {
  if (!iso) return false;
  return new Date(iso).getTime() < Date.now();
}
