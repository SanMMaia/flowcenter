import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { hasSupabaseEnv } from "@/lib/env";
import { AppShell } from "@/components/app-shell";
import { SetupNotice } from "@/components/setup-notice";
import { signOut } from "@/lib/actions/auth";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (!hasSupabaseEnv()) {
    return <SetupNotice />;
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("nome, email, papel, ativo")
    .eq("id", user.id)
    .maybeSingle();

  // Usuário desativado pelo admin: mostra aviso com botão de sair.
  // (Não redireciona para /login porque o proxy devolveria para /hoje — loop.)
  if (profile && profile.ativo === false) {
    return (
      <main className="flex min-h-screen items-center justify-center px-4 py-12">
        <div className="card w-full max-w-md space-y-4 p-6 text-center sm:p-8">
          <h1 className="text-lg font-semibold text-slate-900">Acesso desativado</h1>
          <p className="text-sm text-slate-500">
            Seu usuário está inativo no FlowCenter. Fale com um administrador para reativar o
            acesso.
          </p>
          <form action={signOut} className="flex justify-center">
            <button type="submit" className="btn btn-secondary">
              Sair
            </button>
          </form>
        </div>
      </main>
    );
  }

  const shellProfile = {
    nome: (profile?.nome as string | undefined) ?? user.email ?? "Usuário",
    email: (profile?.email as string | undefined) ?? user.email ?? null,
    papel: ((profile?.papel as "admin" | "membro" | undefined) ?? "membro"),
  };

  return <AppShell profile={shellProfile}>{children}</AppShell>;
}
