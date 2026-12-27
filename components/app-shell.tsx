"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  Building2,
  ClipboardList,
  Home,
  LogOut,
  Settings,
  SquareCheck,
  Workflow,
} from "lucide-react";
import { signOut } from "@/lib/actions/auth";
import { cn } from "@/lib/utils";

type NavItem = {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
};

const NAV_ITEMS: NavItem[] = [
  { href: "/hoje", label: "Hoje", icon: Home },
  { href: "/solicitacoes", label: "Solicitações", icon: ClipboardList },
  { href: "/lembretes", label: "Lembretes", icon: Bell },
  { href: "/tarefas", label: "Tarefas ClickUp", icon: SquareCheck },
  { href: "/clientes", label: "Clientes", icon: Building2 },
  { href: "/configuracoes", label: "Configurações", icon: Settings },
];

function isActive(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}

function initials(nome: string): string {
  const parts = nome.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function Brand() {
  return (
    <Link href="/hoje" className="flex items-center gap-2.5">
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-lg shadow-indigo-950/40">
        <Workflow className="h-5 w-5" />
      </span>
      <span className="leading-tight">
        <span className="block text-sm font-semibold tracking-tight text-white">FlowCenter</span>
        <span className="block text-[11px] text-slate-400">Suporte Eobra</span>
      </span>
    </Link>
  );
}

function LogoutButton({ compact = false }: { compact?: boolean }) {
  return (
    <form action={signOut}>
      <button
        type="submit"
        title="Sair"
        className={cn(
          "inline-flex items-center gap-1.5 rounded-lg text-slate-400 transition-colors hover:bg-slate-800 hover:text-white",
          compact ? "p-2" : "w-full px-3 py-2 text-xs",
        )}
      >
        <LogOut className="h-4 w-4" />
        {compact ? null : <span>Sair da conta</span>}
      </button>
    </form>
  );
}

export function AppShell({
  profile,
  children,
}: {
  profile: { nome: string; email: string | null; papel: "admin" | "membro" };
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const displayName = profile.nome || profile.email || "Usuário";

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[256px_1fr]">
      {/* Sidebar desktop */}
      <aside className="sticky top-0 hidden h-screen flex-col bg-slate-900 lg:flex">
        <div className="px-5 pt-6 pb-5">
          <Brand />
        </div>

        <nav className="flex-1 space-y-1 px-3">
          {NAV_ITEMS.map((item) => {
            const active = isActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-indigo-600 text-white shadow-sm shadow-indigo-950/40"
                    : "text-slate-400 hover:bg-slate-800 hover:text-white",
                )}
              >
                <item.icon className="h-4 w-4 shrink-0" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="mx-3 mb-4 rounded-xl bg-slate-800/60 p-3">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-500/20 text-xs font-semibold text-indigo-200">
              {initials(displayName)}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-white">{displayName}</p>
              <p className="text-[11px] text-slate-400 capitalize">{profile.papel}</p>
            </div>
            <LogoutButton compact />
          </div>
        </div>
      </aside>

      <div className="flex min-h-screen flex-col">
        {/* Header mobile */}
        <header className="sticky top-0 z-20 border-b border-slate-800 bg-slate-900 lg:hidden">
          <div className="flex items-center justify-between px-4 py-3">
            <Brand />
            <LogoutButton compact />
          </div>
          <nav className="flex gap-1 overflow-x-auto px-3 pb-3">
            {NAV_ITEMS.map((item) => {
              const active = isActive(pathname, item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors",
                    active
                      ? "bg-indigo-600 text-white"
                      : "bg-slate-800/60 text-slate-300 hover:bg-slate-800",
                  )}
                >
                  <item.icon className="h-3.5 w-3.5" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </header>

        <main className="mx-auto w-full max-w-[1400px] flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-9">
          {children}
        </main>
      </div>
    </div>
  );
}
