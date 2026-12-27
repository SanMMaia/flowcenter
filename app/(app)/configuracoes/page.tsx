import { redirect } from "next/navigation";
import { CheckCircle2, Circle, Database, KeyRound, Users } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { hasClickUpEnv } from "@/lib/env";
import type { ProfileRow } from "@/lib/types";
import { ProfileForm } from "@/components/profile-form";

export const metadata = { title: "Configurações" };

export default async function ConfiguracoesPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const [profileRes, teamRes, listsRes] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
    supabase.from("profiles").select("id, nome, email, papel, ativo").order("nome"),
    supabase.from("clickup_lists").select("list_id", { count: "exact", head: true }),
  ]);

  const profile = (profileRes.data as ProfileRow | null) ?? {
    id: user.id,
    nome: user.email ?? "Usuário",
    email: user.email ?? null,
    papel: "membro" as const,
    clickup_user_id: null,
    ativo: true,
  };
  const team = (teamRes.data ?? []) as ProfileRow[];
  const clickupConfigured = hasClickUpEnv();
  const monitoredLists = listsRes.count ?? 0;

  return (
    <div className="space-y-7">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Configurações</h1>
        <p className="text-sm text-slate-500">Seu perfil, status das integrações e equipe.</p>
      </header>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <section className="card space-y-4 p-5 sm:p-6">
          <h2 className="text-sm font-semibold text-slate-900">Meu perfil</h2>
          <ProfileForm profile={profile} />
        </section>

        <aside className="space-y-5">
          <section className="card space-y-4 p-5">
            <h2 className="text-sm font-semibold text-slate-900">Status das integrações</h2>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-2.5">
                <Database className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                <div>
                  <p className="font-medium text-slate-800">Supabase</p>
                  <p className="text-xs text-slate-500">Banco, autenticação e RLS ativos.</p>
                </div>
                <CheckCircle2 className="ml-auto h-4 w-4 shrink-0 text-emerald-500" />
              </li>
              <li className="flex items-start gap-2.5">
                <KeyRound className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                <div>
                  <p className="font-medium text-slate-800">ClickUp (API REST)</p>
                  <p className="text-xs text-slate-500">
                    {clickupConfigured
                      ? "Credenciais configuradas. Sincronização entra na Fase 2."
                      : "Cadastre CLICKUP_API_TOKEN e CLICKUP_TEAM_ID para habilitar na Fase 2."}
                  </p>
                </div>
                {clickupConfigured ? (
                  <CheckCircle2 className="ml-auto h-4 w-4 shrink-0 text-emerald-500" />
                ) : (
                  <Circle className="ml-auto h-4 w-4 shrink-0 text-slate-300" />
                )}
              </li>
              <li className="flex items-start gap-2.5">
                <Users className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                <div>
                  <p className="font-medium text-slate-800">Listas monitoradas</p>
                  <p className="text-xs text-slate-500">
                    {monitoredLists > 0
                      ? `${monitoredLists} lista(s) cadastrada(s).`
                      : "Nenhuma lista configurada — escolha na Fase 2."}
                  </p>
                </div>
              </li>
            </ul>
          </section>

          <section className="card p-5">
            <h2 className="text-sm font-semibold text-slate-900">Equipe</h2>
            <ul className="mt-3 space-y-2">
              {team.map((member) => (
                <li key={member.id} className="flex items-center justify-between gap-3 text-sm">
                  <span className="min-w-0">
                    <span className="block truncate font-medium text-slate-800">
                      {member.nome}
                      {member.id === user.id ? <span className="text-slate-400"> (você)</span> : null}
                    </span>
                    <span className="block truncate text-xs text-slate-500">{member.email ?? "—"}</span>
                  </span>
                  <span className="chip shrink-0 bg-slate-100 text-slate-600 capitalize ring-1 ring-slate-200 ring-inset">
                    {member.papel}
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-xs leading-relaxed text-slate-500">
              Novos usuários são criados pelo administrador em Supabase → Authentication → Users. O
              primeiro usuário do projeto vira <strong>admin</strong>; os demais entram como membro.
            </p>
          </section>
        </aside>
      </div>
    </div>
  );
}
