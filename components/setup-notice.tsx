import { Database, KeyRound, ListChecks, Workflow } from "lucide-react";

/** Exibido quando faltam as variáveis do Supabase (primeiro uso / setup). */
export function SetupNotice() {
  const steps = [
    {
      icon: KeyRound,
      title: "1. Variáveis de ambiente",
      text: (
        <>
          Copie <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">.env.example</code> para{" "}
          <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">.env.local</code> e preencha{" "}
          <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">NEXT_PUBLIC_SUPABASE_URL</code> e{" "}
          <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">NEXT_PUBLIC_SUPABASE_ANON_KEY</code>{" "}
          (Supabase → Project Settings → API). Na Vercel, cadastre as mesmas variáveis no projeto.
        </>
      ),
    },
    {
      icon: Database,
      title: "2. Banco de dados",
      text: (
        <>
          Rode o arquivo{" "}
          <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">
            supabase/migrations/20261227000000_init.sql
          </code>{" "}
          no SQL Editor do Supabase. Ele cria as tabelas, os triggers e as políticas de acesso (RLS).
        </>
      ),
    },
    {
      icon: ListChecks,
      title: "3. Primeiro acesso",
      text: (
        <>
          Em Supabase → Authentication → Users, crie seu usuário com e-mail e senha e marque{" "}
          <strong>Auto Confirm User</strong>. O primeiro usuário criado vira <strong>admin</strong>; os
          próximos entram como <strong>membro</strong>. Depois acesse o app e faça login com esse
          e-mail e senha.
        </>
      ),
    },
  ];

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-12">
      <div className="w-full max-w-2xl space-y-8">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-lg shadow-indigo-600/25">
            <Workflow className="h-6 w-6" />
          </div>
          <div>
            <p className="text-lg font-semibold tracking-tight text-slate-900">FlowCenter</p>
            <p className="text-sm text-slate-500">Suporte Eobra · configuração pendente</p>
          </div>
        </div>

        <div className="card space-y-6 p-6 sm:p-8">
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-slate-900">
              Falta conectar o Supabase para o app iniciar
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Siga os passos abaixo neste ambiente (e repita as variáveis na Vercel quando for
              publicar).
            </p>
          </div>

          <ol className="space-y-5">
            {steps.map((step) => (
              <li key={step.title} className="flex gap-3">
                <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                  <step.icon className="h-4 w-4" />
                </div>
                <div className="space-y-1 text-sm leading-relaxed text-slate-600">
                  <p className="font-medium text-slate-900">{step.title}</p>
                  <p>{step.text}</p>
                </div>
              </li>
            ))}
          </ol>

          <div className="rounded-xl bg-slate-50 p-4 text-xs leading-relaxed text-slate-500">
            <strong className="text-slate-700">Fase 2 (ClickUp):</strong> depois preencha{" "}
            <code className="rounded bg-white px-1.5 py-0.5">CLICKUP_API_TOKEN</code> e{" "}
            <code className="rounded bg-white px-1.5 py-0.5">CLICKUP_TEAM_ID</code> para sincronizar as
            tarefas e converter lembretes/solicitações em tarefas.
          </div>
        </div>
      </div>
    </main>
  );
}
