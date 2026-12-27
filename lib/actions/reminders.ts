"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { parseLocalInputToISO } from "@/lib/format";
import type { FormState } from "@/lib/types";

const uuidSchema = z.string().uuid();

function textOrNull(formData: FormData, key: string): string | null {
  const value = formData.get(key);
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed === "" ? null : trimmed;
}

function revalidateReminderPaths() {
  revalidatePath("/hoje");
  revalidatePath("/lembretes");
  revalidatePath("/solicitacoes");
}

async function updateReminderById(
  id: string,
  patch: Record<string, unknown>,
): Promise<boolean> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user || !uuidSchema.safeParse(id).success) return false;

  const { error } = await supabase.from("reminders").update(patch).eq("id", id);
  if (error) return false;
  revalidateReminderPaths();
  return true;
}

export async function createReminderAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Sessão expirada. Entre novamente." };

  const titulo = String(formData.get("titulo") ?? "").trim();
  if (titulo.length < 2) return { error: "Escreva o lembrete." };

  const lembrarEm = parseLocalInputToISO(formData.get("lembrar_em"));
  const clientIdRaw = textOrNull(formData, "client_id");
  const requestIdRaw = textOrNull(formData, "request_id");
  const clientId = clientIdRaw && uuidSchema.safeParse(clientIdRaw).success ? clientIdRaw : null;
  const requestId = requestIdRaw && uuidSchema.safeParse(requestIdRaw).success ? requestIdRaw : null;

  const { error } = await supabase.from("reminders").insert({
    titulo,
    notas: textOrNull(formData, "notas"),
    lembrar_em: lembrarEm,
    client_id: clientId,
    request_id: requestId,
    responsavel_id: user.id,
    created_by: user.id,
  });

  if (error) return { error: `Não foi possível salvar o lembrete: ${error.message}` };

  revalidateReminderPaths();
  return { success: "Lembrete salvo.", ts: Date.now() };
}

export async function completeReminderAction(formData: FormData): Promise<void> {
  await updateReminderById(String(formData.get("id") ?? ""), { status: "concluido" });
}

export async function reopenReminderAction(formData: FormData): Promise<void> {
  await updateReminderById(String(formData.get("id") ?? ""), { status: "pendente" });
}

export async function archiveReminderAction(formData: FormData): Promise<void> {
  await updateReminderById(String(formData.get("id") ?? ""), { status: "arquivado" });
}

export async function snoozeReminderAction(formData: FormData): Promise<void> {
  const id = String(formData.get("id") ?? "");
  if (!uuidSchema.safeParse(id).success) return;

  const days = Number(formData.get("days") ?? "1");
  const safeDays = Number.isFinite(days) && days > 0 && days <= 90 ? days : 1;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;

  const { data: reminder } = await supabase
    .from("reminders")
    .select("lembrar_em")
    .eq("id", id)
    .maybeSingle();

  const current = reminder?.lembrar_em ? new Date(reminder.lembrar_em as string) : null;
  const base = current && current.getTime() > Date.now() ? current : new Date();
  const next = new Date(base.getTime() + safeDays * 24 * 60 * 60 * 1000);

  await updateReminderById(id, { lembrar_em: next.toISOString() });
}
