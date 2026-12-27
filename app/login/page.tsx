import { Workflow } from "lucide-react";
import { hasSupabaseEnv } from "@/lib/env";
import { LoginForm } from "@/components/login-form";
import { SetupNotice } from "@/components/setup-notice";

export const metadata = { title: "Entrar" };

export default function LoginPage() {
  if (!hasSupabaseEnv()) {
    return <SetupNotice />;
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-12">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_50%_at_50%_0%,rgba(79,70,229,0.14),transparent_70%)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-40 left-1/2 h-80 w-[42rem] -translate-x-1/2 rounded-full bg-indigo-200/30 blur-3xl"
      />

      <div className="relative w-full max-w-md space-y-6">
        <div className="flex flex-col items-center gap-3 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-lg shadow-indigo-600/25">
            <Workflow className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900">FlowCenter</h1>
            <p className="mt-1 text-sm text-slate-500">
              Atendimentos, retornos e lembretes do suporte Eobra.
            </p>
          </div>
        </div>

        <div className="card p-6 sm:p-8">
          <LoginForm />
        </div>
      </div>
    </main>
  );
}
