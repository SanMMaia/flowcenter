"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { parseLocalInputToISO } from "@/lib/format";
import type { FormState, RequestStatus } from "@/lib/types";

const REQUEST_TYPE_VALUES = [
  "correcao",
  "novo_recurso",
  "duvida",
  "melhoria",
  "outro",
] as const;
const PRIORITY_VALUES = ["urgente", "alta", "normal", "baixa"] as const;
const STATUS_VALUES = [
  "novo",
  "em_analise",
  "aguardando_dev",
  "em_desenvolvimento",
  "aguardando_cliente",
  "resolvido",
  "cancelado",
] as const;
const ORIGIN_VALUES = ["cliente", "dev", "suporte", "sistema"] as const;

const uuidSchema = z.string().uuid();

function textOrNull(formData: FormData, key: string): string | null {
  const value = formData.get(key);
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed === "" ? null : trimmed;
}

function revalidateRequestPaths(requestId?: string) {
  revalidatePath("/hoje");
  revalidatePath("/solicitacoes");
  revalidatePath("/lembretes");
  if (requestId) revalidatePath(`/solicitacoes/${requestId}`);
}

const createRequestSchema = z.object({
  titulo: z.string().trim().min(3, "Informe um título com pelo menos 3 caracteres."),
  descricao: z.string().trim().nullable(),
  tipo: z.enum(REQUEST_TYPE_VALUES),
  prioridade: z.enum(PRIORITY_VALUES),
  modulo: z.string().trim().nullable(),
  client_id: z.string().uuid().nullable(),
  responsavel_id: z.string().uuid().nullable(),
});

export async function createRequestAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Sessão expirada. Entre novamente." };

  const clientIdRaw = textOrNull(formData, "client_id");
  const responsavelRaw = textOrNull(formData, "responsavel_id");

  const parsed = createRequestSchema.safeParse({
    titulo: String(formData.get("titulo") ?? ""),
    descricao: textOrNull(formData, "descricao"),
    tipo: String(formData.get("tipo") ?? "correcao"),
    prioridade: String(formData.get("prioridade") ?? "normal"),
    modulo: textOrNull(formData, "modulo"),
    client_id: clientIdRaw,
    responsavel_id: responsavelRaw ?? user.id,
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  }

  const { data, error } = await supabase
    .from("requests")
    .insert({
      titulo: parsed.data.titulo,
      descricao: parsed.data.descricao,
      tipo: parsed.data.tipo,
      prioridade: parsed.data.prioridade,
      modulo: parsed.data.modulo,
      client_id: parsed.data.client_id,
      responsavel_id: parsed.data.responsavel_id,
      created_by: user.id,
    })
    .select("id")
    .single();

  if (error || !data) {
    return { error: `Não foi possível criar a solicitação: ${error?.message ?? "erro desconhecido"}` };
  }

  revalidateRequestPaths(data.id as string);
  redirect(`/solicitacoes/${data.id}`);
}

export async function addReturnAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Sessão expirada. Entre novamente." };

  const requestId = String(formData.get("request_id") ?? "");
  if (!uuidSchema.safeParse(requestId).success) {
    return { error: "Solicitação inválida." };
  }

  const conteudo = String(formData.get("conteudo") ?? "").trim();
  if (conteudo.length < 2) {
    return { error: "Escreva o retorno antes de salvar." };
  }

  const origemParsed = z.enum(ORIGIN_VALUES).safeParse(String(formData.get("origem") ?? "suporte"));
  if (!origemParsed.success) return { error: "Origem inválida." };

  const ocorridoEm = parseLocalInputToISO(formData.get("ocorrido_em")) ?? new Date().toISOString();
  const proximoRetorno = parseLocalInputToISO(formData.get("proximo_retorno_em"));
  const limparProximo = String(formData.get("limpar_proximo_retorno") ?? "") === "1";

  const { error: insertError } = await supabase.from("request_returns").insert({
    request_id: requestId,
    origem: origemParsed.data,
    conteudo,
    ocorrido_em: ocorridoEm,
    autor_id: user.id,
  });
  if (insertError) {
    return { error: `Não foi possível salvar o retorno: ${insertError.message}` };
  }

  const patch: Record<string, unknown> = { ultimo_retorno_em: ocorridoEm };
  if (limparProximo) {
    patch.proximo_retorno_em = null;
  } else if (proximoRetorno) {
    patch.proximo_retorno_em = proximoRetorno;
  }

  const statusRaw = String(formData.get("status") ?? "");
  if (statusRaw) {
    const statusParsed = z.enum(STATUS_VALUES).safeParse(statusRaw);
    if (statusParsed.success) {
      patch.status = statusParsed.data;
      patch.resolvido_em = statusParsed.data === "resolvido" ? new Date().toISOString() : null;
      // Solicitação encerrada não deve continuar aparecendo como retorno pendente.
      if (statusParsed.data === "resolvido" || statusParsed.data === "cancelado") {
        patch.proximo_retorno_em = null;
      }
    }
  }

  const { error: updateError } = await supabase.from("requests").update(patch).eq("id", requestId);
  if (updateError) {
    return { error: `Retorno salvo, mas não foi possível atualizar a solicitação: ${updateError.message}` };
  }

  revalidateRequestPaths(requestId);
  return { success: "Retorno registrado.", ts: Date.now() };
}

export async function updateRequestStatusAction(formData: FormData): Promise<void> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;

  const requestId = String(formData.get("request_id") ?? "");
  const statusParsed = z.enum(STATUS_VALUES).safeParse(String(formData.get("status") ?? ""));
  if (!uuidSchema.safeParse(requestId).success || !statusParsed.success) return;

  const closed = statusParsed.data === "resolvido" || statusParsed.data === "cancelado";
  await supabase
    .from("requests")
    .update({
      status: statusParsed.data as RequestStatus,
      resolvido_em: statusParsed.data === "resolvido" ? new Date().toISOString() : null,
      ...(closed ? { proximo_retorno_em: null } : {}),
    })
    .eq("id", requestId);

  revalidateRequestPaths(requestId);
}

export async function updateRequestAssigneeAction(formData: FormData): Promise<void> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;

  const requestId = String(formData.get("request_id") ?? "");
  if (!uuidSchema.safeParse(requestId).success) return;
  const responsavelRaw = textOrNull(formData, "responsavel_id");
  const responsavelId = responsavelRaw && uuidSchema.safeParse(responsavelRaw).success ? responsavelRaw : null;

  await supabase.from("requests").update({ responsavel_id: responsavelId }).eq("id", requestId);
  revalidateRequestPaths(requestId);
}

export async function clearNextReturnAction(formData: FormData): Promise<void> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;

  const requestId = String(formData.get("request_id") ?? "");
  if (!uuidSchema.safeParse(requestId).success) return;

  await supabase.from("requests").update({ proximo_retorno_em: null }).eq("id", requestId);
  revalidateRequestPaths(requestId);
}
