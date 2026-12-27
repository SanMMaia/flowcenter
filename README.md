# FlowCenter · Suporte Eobra

Central de atendimentos do suporte Eobra: solicitações com timeline de retornos, lembretes de
captura rápida e (Fase 2) acompanhamento e criação de tarefas no ClickUp.

- **Stack:** Next.js 16 (App Router) + React 19 + TypeScript + Tailwind CSS 4
- **Banco e login:** Supabase (Postgres + Auth + RLS)
- **Hospedagem:** Vercel
- **Idioma:** pt-BR · fuso `America/Sao_Paulo`

Escopo completo em [`docs/escopo-mvp.md`](docs/escopo-mvp.md).

## O que já funciona (Fase 1)

- Login por e-mail e senha (contas criadas no Supabase; primeiro usuário vira `admin`).
- **Hoje:** retornos atrasados/de hoje, lembretes vencendo, solicitações paradas há 3+ dias,
  captura rápida de lembrete e mudanças do ClickUp.
- **Solicitações:** listagem com filtros (status, tipo, cliente, busca), criação, detalhe com
  timeline de retornos (cliente, dev, suporte, sistema), próximo retorno com atalhos
  (amanhã, 2 dias, 1 semana), status e responsável.
- **Lembretes:** captura rápida, conclusão, adiamento (+1 dia / +1 semana), arquivamento e
  reabertura.
- **Clientes:** cadastro, edição, ativação/inativação e vínculo com a opção do campo
  `Clientes x Produtos` do ClickUp.
- **Configurações:** perfil (nome e ID de usuário ClickUp), status das integrações e equipe.
- **Tarefas ClickUp:** tela informativa — sincronização e conversão em tarefa entram na Fase 2.

Sem as variáveis do Supabase, o app abre uma tela com o passo a passo de configuração.

## Rodando localmente

Requisitos: Node 20+ e um projeto Supabase.

```bash
npm install
cp .env.example .env.local   # preencha as variáveis (veja abaixo)
npm run dev
```

Acesse http://localhost:3000.

### 1. Supabase

1. Crie um projeto em [supabase.com](https://supabase.com).
2. Em **SQL Editor**, execute o conteúdo de
   [`supabase/migrations/20261227000000_init.sql`](supabase/migrations/20261227000000_init.sql).
   Ele cria enums, tabelas, triggers, permissões e políticas de RLS. Em um projeto novo, rode uma
   única vez (o script não é idempotente).
3. Em **Authentication → Users**, crie os usuários da equipe com e-mail e senha, marcando
   **Auto Confirm User**. O primeiro usuário criado vira `admin`; os demais entram como `membro`.
4. Em **Project Settings → API**, copie `Project URL` e `anon public key` para o `.env.local`.

### 2. Variáveis de ambiente

| Variável | Obrigatória | Onde usar |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | sim | app (cliente e servidor) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | sim | app (cliente e servidor) |
| `SUPABASE_SERVICE_ROLE_KEY` | Fase 2 | sincronização ClickUp / rotinas administrativas — nunca expor no cliente |
| `CLICKUP_API_TOKEN` | Fase 2 | API REST do ClickUp (somente servidor) |
| `CLICKUP_TEAM_ID` | Fase 2 | workspace do ClickUp |

### 3. Banco: o que a migração cria

- Tabelas: `profiles`, `clients`, `requests` (número sequencial exibido como `AT-0001`),
  `request_returns`, `reminders` e o cache do ClickUp (`clickup_lists`, `clickup_tasks`,
  `clickup_fields`, `clickup_members`).
- Trigger em `auth.users` que cria o `perfil` automaticamente.
- RLS em todas as tabelas: qualquer membro ativo lê e opera os dados do suporte; alterar
  papel/ativo de usuário, excluir clientes/solicitações/lembretes e gerenciar listas monitoradas
  é restrito a `admin`. O cache do ClickUp é escrito apenas via `service_role` (servidor).

## Deploy na Vercel

1. Suba o repositório no GitHub e importe o projeto na Vercel (framework detectado: Next.js).
2. Cadastre as variáveis de ambiente do `.env.example` em **Project Settings → Environment
   Variables** (Production e Preview).
3. Faça o deploy. O login inicial usa os usuários criados no Supabase Auth.

> As rotinas automáticas de sincronização do ClickUp (Fase 2) podem rodar por `pg_cron` no
> Supabase ou por Vercel Cron — no plano Hobby o cron da Vercel roda cerca de 1x por dia.

## Estrutura

```
app/
  login/                 página de login (fora do shell)
  (app)/                 área autenticada (layout com shell + checagem de sessão)
    hoje/                painel do dia
    solicitacoes/        lista, nova e [id] detalhe com timeline
    lembretes/           captura rápida e abas
    tarefas/             Fase 2 (ClickUp)
    clientes/            lista e [id] edição
    configuracoes/       perfil, integrações e equipe
components/              UI (shell, formulários, badges, itens de lembrete...)
lib/
  actions/               Server Actions (auth, clients, requests, reminders, profile)
  supabase/              clientes browser e server (@supabase/ssr)
  format.ts              datas no fuso America/Sao_Paulo, AT-0001, prazos
  types.ts               enums, rótulos pt-BR e tipos das linhas
proxy.ts                 renovação de sessão e proteção de rotas (antigo middleware)
supabase/migrations/     SQL de inicialização do banco
docs/escopo-mvp.md       escopo e modelo de dados
```

## Fase 2 (ClickUp) — próximos passos

- Integração REST no servidor: sincronizar listas monitoradas, cachear tarefas e campos
  personalizados, sinalizar o que mudou desde a última sincronização.
- Conversão de lembrete/solicitação em tarefa: `POST /list/{list_id}/task` e
  `POST /task/{task_id}/field/{field_id}` preenchendo `Clientes x Produtos` (ex.: `Acip - Eobra`)
  e `Produtos` (ex.: `Eobra`), resolvendo `field_id`/`option_id` por lista.
- Mapear o ID de usuário ClickUp em cada perfil para "Minhas tarefas".

## Scripts

```bash
npm run dev     # desenvolvimento
npm run lint    # ESLint
npm run build   # build de produção
npm run start   # serve o build
```
