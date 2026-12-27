"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { FormState } from "@/lib/types";

export async function updateProfileAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Sessão expirada. Entre novamente." };

  const nome = String(formData.get("nome") ?? "").trim();
  if (nome.length < 2) return { error: "Informe seu nome." };
  const clickupRaw = String(formData.get("clickup_user_id") ?? "").trim();

  const { error } = await supabase
    .from("profiles")
    .update({ nome, clickup_user_id: clickupRaw === "" ? null : clickupRaw })
    .eq("id", user.id);

  if (error) return { error: `Não foi possível salvar: ${error.message}` };

  revalidatePath("/configuracoes");
  revalidatePath("/hoje");
  revalidatePath("/solicitacoes");
  return { success: "Perfil atualizado.", ts: Date.now() };
}
