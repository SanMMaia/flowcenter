"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import type { FormState } from "@/lib/types";

const clientSchema = z.object({
  nome: z.string().trim().min(2, "Informe o nome da construtora."),
  contato_nome: z.string().trim().nullable(),
  contato_email: z.string().trim().nullable(),
  contato_telefone: z.string().trim().nullable(),
  observacoes: z.string().trim().nullable(),
  clickup_client_product_option: z.string().trim().nullable(),
});

function textOrNull(formData: FormData, key: string): string | null {
  const value = formData.get(key);
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed === "" ? null : trimmed;
}

function parseClientForm(formData: FormData) {
  return clientSchema.safeParse({
    nome: String(formData.get("nome") ?? ""),
    contato_nome: textOrNull(formData, "contato_nome"),
    contato_email: textOrNull(formData, "contato_email"),
    contato_telefone: textOrNull(formData, "contato_telefone"),
    observacoes: textOrNull(formData, "observacoes"),
    clickup_client_product_option: textOrNull(
      formData,
      "clickup_client_product_option",
    ),
  });
}

function revalidateClientPaths(id?: string) {
  revalidatePath("/clientes");
  revalidatePath("/hoje");
  revalidatePath("/solicitacoes");
  revalidatePath("/lembretes");
  if (id) revalidatePath(`/clientes/${id}`);
}

export async function createClientAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Sessão expirada. Entre novamente." };

  const parsed = parseClientForm(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  }

  const { error } = await supabase
    .from("clients")
    .insert({ ...parsed.data, created_by: user.id });

  if (error) return { error: `Não foi possível salvar: ${error.message}` };

  revalidateClientPaths();
  return { success: "Cliente cadastrado.", ts: Date.now() };
}

export async function updateClientAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Sessão expirada. Entre novamente." };

  const id = String(formData.get("id") ?? "");
  if (!z.string().uuid().safeParse(id).success) {
    return { error: "Cliente inválido." };
  }

  const parsed = parseClientForm(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  }

  const { error } = await supabase
    .from("clients")
    .update(parsed.data)
    .eq("id", id);

  if (error) return { error: `Não foi possível salvar: ${error.message}` };

  revalidateClientPaths(id);
  return { success: "Cliente atualizado.", ts: Date.now() };
}

export async function toggleClientActiveAction(formData: FormData): Promise<void> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;

  const id = String(formData.get("id") ?? "");
  const ativar = String(formData.get("ativar") ?? "") === "1";
  if (!z.string().uuid().safeParse(id).success) return;

  await supabase.from("clients").update({ ativo: ativar }).eq("id", id);
  revalidateClientPaths(id);
}
