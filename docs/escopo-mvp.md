# FlowCenter — Escopo do MVP

**Versão:** 0.1 (rascunho para validação) · **Data:** 27/12/2026
**Contexto:** suporte do Eobra (ERP para construtoras)

---

## 1. Problema

O suporte do Eobra recebe solicitações de construtoras (dúvidas, correções, novos recursos) por vários canais. Parte dessas solicitações vira tarefa no ClickUp, e ao longo dos dias acontecem **retornos**: o cliente cobra, o desenvolvimento responde, o suporte testa e devolve ao cliente.

Hoje falta um lugar único para:

- registrar o atendimento do dia a dia (em "dias corridos" a anotação se perde);
- acompanhar os retornos de cada solicitação;
- ver as tarefas do ClickUp ligadas ao suporte;
- lembrar de retomar um assunto e, quando fizer sentido, transformá-lo em tarefa no ClickUp.

## 2. Objetivo do MVP

Aplicação web em português, para a equipe de suporte, que centraliza atendimentos, retornos e lembretes, integrada ao ClickUp para **ler tarefas, criar tarefas e converter lembretes/solicitações em tarefas** — preenchendo os campos personalizados usados hoje no ClickUp (`Clientes x Produtos` e `Produtos`).

## 3. Decisões travadas

| Tema | Decisão |
|---|---|
| Usuários | Equipe de suporte (multiusuário, com login) |
| Banco e servidor | Supabase (Postgres, Auth, RLS) |
| Deploy | Vercel |
| Formato | Aplicação web no navegador (pt-BR) |
| "Retorno" | Timeline completa da solicitação: cliente, dev, suporte (e eventos do sistema) |
| Estrutura no ClickUp | Tarefas espalhadas em várias listas; o app acompanha as listas escolhidas na configuração |
| Integração | API REST oficial do ClickUp (token pessoal, no servidor) + MCP apenas para consultas por conversa no OpenCode |
| Conversão para ClickUp | Lembretes **e** solicitações podem virar tarefa, com os campos personalizados |

> Observação: com Supabase + Vercel o app deixa de ser "local" e passa a ser um sistema web multiusuário. Isso exige autenticação, controle de acesso (RLS) e gestão do token do ClickUp no servidor.

## 4. Conceitos e entidades

### 4.1 Cliente (construtora)
Cadastro simples: nome, contatos, observações e o **mapeamento com o ClickUp** — qual opção do campo `Clientes x Produtos` corresponde a esse cliente (ex.: cliente *Acip* → opção `Acip - Eobra`). Esse mapeamento pré-preenche a conversão para tarefa.

### 4.2 Solicitação (atendimento)
O "caso" do suporte. Campos: número amigável (ex.: `AT-0001`), cliente, título, descrição, tipo, módulo do Eobra, prioridade, status, responsável, próximo retorno, último retorno, tarefa ClickUp vinculada (id, lista, link).

- **Tipos:** Correção, Novo recurso, Dúvida, Melhoria/Configuração, Outro
- **Status:** Novo → Em análise → Aguardando dev → Em desenvolvimento → Aguardando cliente → Resolvido (ou Cancelado)

### 4.3 Retorno (timeline)
Cada movimentação registrada na solicitação, em ordem cronológica:

- **Origem:** Cliente, Dev/Equipe, Suporte ou Sistema (eventos automáticos, ex.: "Tarefa criada no ClickUp", "Status da tarefa mudou para Concluído")
- **Conteúdo:** texto do que aconteceu
- **Quando aconteceu:** data/hora do fato (padrão: agora)
- **Autor:** quem registrou no FlowCenter
- Ao registrar um retorno o usuário pode definir o **próximo retorno** (atalhos: amanhã, 2 dias, 1 semana, data livre). O próximo retorno fica na solicitação e aparece no painel "Hoje".

### 4.4 Lembrete
Captura rápida de algo para não esquecer: título, notas, data/hora de lembrete, vínculo opcional com cliente e/ou solicitação, responsável.

- **Status:** Pendente, Concluído, Convertido, Arquivado
- Ações: concluir, adiar (snooze), vincular/desvincular, **converter em tarefa ClickUp** (e, opcionalmente, já criar a solicitação vinculada)

### 4.5 Tarefa ClickUp (cópia local)
Espelho das tarefas das listas monitoradas, usado para listar, filtrar e detectar mudanças sem depender de chamadas ao vivo à API. Guarda status, responsáveis, prazo, prioridade, link, campos personalizados e a data da última sincronização.

## 5. Fluxos principais

### 5.1 Capturar lembrete
Barra de captura rápida (título + data/hora + cliente opcional) → lembrete criado como Pendente. Pode ser feito de qualquer tela (atalho no topo).

### 5.2 Registrar retorno e agendar o próximo
Na tela da solicitação: escolher origem, escrever o retorno, opcionalmente definir "próximo retorno" → o retorno entra na timeline, `ultimo_retorno_em` é atualizado e `proximo_retorno_em` é recalculado. Opcionalmente o status da solicitação muda no mesmo formulário.

### 5.3 Converter lembrete em tarefa ClickUp
1. No lembrete, clicar em **Converter em tarefa**.
2. Abre um diálogo com: lista de destino (listas monitoradas), título (pré-preenchido com o lembrete), descrição, **Clientes x Produtos** (pré-preenchido pelo mapeamento do cliente, se houver), **Produtos** (padrão `Eobra`), responsável, prioridade, prazo e status inicial.
3. Ao confirmar: cria a tarefa na API do ClickUp, grava o vínculo no lembrete (id, lista, link), marca o lembrete como **Convertido** e registra uma entrada no histórico.
4. Opcional (checkbox): criar também uma **solicitação vinculada** à tarefa, para acompanhar os retornos desse pedido.

### 5.4 Converter solicitação em tarefa ClickUp
1. Na solicitação, clicar em **Criar tarefa no ClickUp** (ou **Vincular tarefa existente**).
2. Diálogo pré-preenchido: título = título da solicitação; descrição = descrição + últimas informações da timeline; campos personalizados vindos do cliente; lista/status/responsável/prazo a confirmar.
3. Ao confirmar: cria a tarefa, grava o vínculo na solicitação, adiciona entrada de sistema na timeline ("Tarefa criada no ClickUp — link") e sugere mudar o status para **Aguardando dev**.
4. Na sincronização seguinte, mudanças de status da tarefa (ex.: concluída) aparecem na timeline e no painel "Hoje" para você retornar ao cliente.

### 5.5 Acompanhar tarefas do ClickUp
- Tela **Tarefas ClickUp**: tarefas das listas monitoradas, com filtros (minhas, abertas, por lista, status, busca por nome) e botão **Atualizar agora**.
- **Minhas tarefas**: tarefas atribuídas ao usuário do ClickUp vinculado ao perfil.
- Tarefas cuja **status/prazo/responsável mudou** desde a última sincronização ficam sinalizadas ("mudou"), e alimentam o painel "Hoje".
- Tarefa concluída e vinculada a solicitação → sugere retornar ao cliente.

### 5.6 Criar tarefa avulsa
Mesmo diálogo da conversão, sem vínculo obrigatório com lembrete/solicitação.

### 5.7 Painel "Hoje"
O coração do app, com blocos:

- **Lembretes** de hoje e atrasados
- **Retornos agendados** para hoje/atrasados (solicitações com `proximo_retorno_em <= hoje`)
- **Tarefas ClickUp que mudaram** (concluídas ou alteradas)
- **Solicitações sem retorno** há X dias (ex.: > 3 dias)
- Captura rápida de lembrete

## 6. Modelo de dados (Supabase/Postgres)

Todas as tabelas com RLS habilitada. Equipe única → usuários autenticados leem e escrevem os dados operacionais; configurações (listas do ClickUp, papéis) restritas a administradores.

| Tabela | Colunas principais |
|---|---|
| `profiles` | `id` (= auth.users), `nome`, `email`, `papel` (`admin`/`membro`), `clickup_user_id`, `ativo` |
| `clients` | `id`, `nome`, `contato_nome`, `contato_email`, `contato_telefone`, `observacoes`, `clickup_client_product_option` (nome da opção, ex.: `Acip - Eobra`), `ativo`, `created_by`, timestamps |
| `requests` | `id`, `numero` (`AT-0001`), `client_id`, `titulo`, `descricao`, `tipo`, `modulo`, `prioridade`, `status`, `responsavel_id`, `proximo_retorno_em`, `ultimo_retorno_em`, `clickup_task_id`, `clickup_list_id`, `clickup_url`, `created_by`, `created_at`, `updated_at`, `resolvido_em` |
| `request_returns` | `id`, `request_id`, `origem` (`cliente`/`dev`/`suporte`/`sistema`), `conteudo`, `ocorrido_em`, `autor_id`, `created_at` |
| `reminders` | `id`, `titulo`, `notas`, `lembrar_em`, `status` (`pendente`/`concluido`/`convertido`/`arquivado`), `client_id`, `request_id`, `responsavel_id`, `clickup_task_id`, `clickup_url`, `convertido_em`, `created_by`, timestamps |
| `clickup_lists` | `list_id` (PK), `nome`, `space_id`, `space_nome`, `folder_id`, `folder_nome`, `ativo`, `padrao_para_criacao`, `ultima_sincronizacao_em`, `erro_sincronizacao` |
| `clickup_tasks` | `task_id` (PK), `list_id`, `nome`, `descricao`, `status_nome`, `status_tipo`, `prioridade`, `responsaveis` (jsonb), `vence_em`, `criado_em`, `atualizado_em`, `concluido_em`, `url`, `parent_task_id`, `tags` (jsonb), `campos_personalizados` (jsonb), `bruto` (jsonb), `sincronizado_em`, `mudou_desde_ultima_sync` |
| `clickup_fields` | `list_id`, `field_id`, `nome`, `tipo`, `opcoes` (jsonb com `id`/`nome`), PK (`list_id`, `field_id`) |
| `clickup_members` | `user_id` (PK), `username`, `email`, `avatar_url`, `papel` |

**Enums:** `request_type` (`correcao`, `novo_recurso`, `duvida`, `melhoria`, `outro`), `request_status` (`novo`, `em_analise`, `aguardando_dev`, `em_desenvolvimento`, `aguardando_cliente`, `resolvido`, `cancelado`), `priority` (`urgente`, `alta`, `normal`, `baixa`), `return_origin` (`cliente`, `dev`, `suporte`, `sistema`), `reminder_status` (`pendente`, `concluido`, `convertido`, `arquivado`).

**Regras:** datas em `timestamptz`, exibidas em `America/Sao_Paulo`. `numero` sequencial gerado no banco. Exclusão de cliente/solicitação via arquivamento (soft delete) quando houver vínculo com ClickUp.

## 7. Integração com o ClickUp

### 7.1 Autenticação
- **API REST oficial** com **Personal API Token** guardado só no servidor (variáveis de ambiente da Vercel: `CLICKUP_API_TOKEN`, `CLICKUP_TEAM_ID`). Nunca expor no cliente.
- O token age como o usuário que o criou: tarefas criadas e comentários aparecem em nome dele. **Recomendação:** usar o token do admin (ou de um usuário dedicado do workspace). Alternativa futura: OAuth por usuário.
- O MCP (já conectado no OpenCode) não é usado pelo app; segue disponível para consultas conversacionais.

### 7.2 Limites (documentação oficial, set/2026)
- API: **100 requisições/minuto por token** nos planos Free Forever, Unlimited e Business; 1.000 no Business Plus; 10.000 no Enterprise.
- Campos personalizados no **Free Forever**: apenas **60 usos no total** (acumulam, não renovam) — se o plano for Free, cada conversão com campos personalizados consome esse limite.
- HTTP 429 → respeitar `X-RateLimit-Reset`.

### 7.3 Leitura e sincronização
1. Descobrir hierarquia: `GET /team/{team_id}/space` → spaces, folders, lists.
2. Listas monitoradas (configuráveis pelo admin): `GET /list/{list_id}/task?include_closed=true&subtasks=true` (paginado) e `GET /list/{list_id}/field` (campos personalizados disponíveis na lista).
3. Membros: `GET /team/{team_id}/member`.
4. Gravar em `clickup_tasks`, `clickup_fields`, `clickup_members`; comparar com a cópia anterior para marcar `mudou_desde_ultima_sync`.
5. Gatilhos: botão **Atualizar agora**, sincronização automática ao abrir telas se os dados estiverem "velhos" (> 5 min) e, opcionalmente, agendada (Supabase `pg_cron`/Edge Function agendada ou Vercel Cron — no plano Hobby da Vercel os crons são limitados a ~1x/dia; no Pro dá para fazer com mais frequência).

### 7.4 Criação de tarefa e campos personalizados
1. `POST /list/{list_id}/task` com `name`, `description`, `assignees`, `priority` (1–4), `due_date`, `status` (status inicial da lista).
2. Gravar os campos personalizados: `POST /task/{task_id}/field/{field_id}` com `{ "value": ... }`.
   - `drop_down`: `value` = **id da opção** (string), ex.: opção `Acip - Eobra`, `Eobra`.
   - `labels`: `value` = **array de ids** das etiquetas.
   - O app resolve `field_id` e `option_id` pelo cache `clickup_fields` **da lista de destino** (campos personalizados são por lista/espaço; o mesmo campo pode ter ids diferentes em listas diferentes).
3. Em Configurações o admin escolhe quais campos são usados na conversão e os padrões:
   - `Clientes x Produtos` — obrigatório (pré-preenchido pelo mapeamento do cliente)
   - `Produtos` — obrigatório, padrão `Eobra`
   - Nomes são casados de forma normalizada (sem acento/maiúsculas); se o nome divergir, o admin ajusta o "nome do campo" na configuração.
4. Ordem: criar no ClickUp → se der certo, gravar vínculo local (não há transação entre bancos). Em erro, o lembrete/solicitação continua não convertido e o erro é exibido.

## 8. Arquitetura

- **Front-end + servidor:** Next.js (App Router) + TypeScript + Tailwind CSS + shadcn/ui; deploy na Vercel.
- **Banco/Auth:** Supabase Postgres + Supabase Auth (login por e-mail e senha, **cadastro fechado** — usuários criados/convites pelo admin), `@supabase/ssr` para sessão via cookies, RLS em todas as tabelas.
- **Acesso ao ClickUp:** Server Actions / Route Handlers do Next.js; token somente em variável de ambiente do servidor.
- **Estrutura sugerida:**

```
app/
  (auth)/login/
  (app)/hoje/
  (app)/solicitacoes/           lista + [id] (detalhe com timeline)
  (app)/lembretes/
  (app)/tarefas/                tarefas ClickUp + criar tarefa
  (app)/clientes/
  (app)/configuracoes/          listas monitoradas, campos padrão, equipe
  api/clickup/                  rotas de sync e criação (server-side)
components/
lib/
  supabase/  clickup/  validation/
supabase/migrations/
docs/
```

- **Segurança:** RLS revisada; `SUPABASE_SERVICE_ROLE_KEY` e `CLICKUP_API_TOKEN` apenas no servidor; chave `anon` no cliente; sem cadastro público; convites por e-mail.

## 9. Telas do MVP

1. **Login** — e-mail e senha, acesso restrito à equipe.
2. **Hoje** — lembretes, retornos do dia/atrasados, tarefas ClickUp que mudaram, solicitações paradas, captura rápida.
3. **Lembretes** — filtros (pendentes/hoje/concluídos/convertidos), concluir, adiar, converter em tarefa.
4. **Solicitações** — lista filtrável + detalhe com campos, cartão da tarefa ClickUp vinculada e timeline de retornos.
5. **Tarefas ClickUp** — listas monitoradas, filtros, atualizar agora, criar tarefa.
6. **Clientes** — cadastro + mapeamento da opção `Clientes x Produtos` + histórico de solicitações.
7. **Configurações** (admin) — escolher listas monitoradas, campos personalizados usados na conversão e padrões, vincular perfil ↔ membro ClickUp, papéis.

## 10. Fora do escopo do MVP

Anexos/arquivos; notificações por WhatsApp, e-mail ou push; relatórios/BI; editar status, comentários ou campos de tarefas existentes no ClickUp (no MVP só ler e criar); OAuth individual; múltiplos workspaces ClickUp; app mobile nativo; offline; controle de horas; SLA.

## 11. Roadmap de entrega

| Fase | Entrega |
|---|---|
| 0 — Fundação | Projeto Supabase, projeto Next.js, login, schema + RLS, deploy inicial na Vercel |
| 1 — Núcleo interno | Clientes, Solicitações + timeline de retornos, Lembretes, tela Hoje (funciona sem ClickUp) |
| 2 — Leitura ClickUp | Configuração de listas monitoradas, sync de tarefas/membros/campos, tela Tarefas ClickUp |
| 3 — Escrita ClickUp | Conversão de lembretes e solicitações, campos personalizados, vínculo, criar tarefa avulsa |
| 4 — Polimento | Sync agendada, alertas internos, busca global, ajustes de UX |

## 12. Riscos e pontos de atenção

- **Plano ClickUp Free:** limite vitalício de 60 usos de campos personalizados e 100 req/min — validar plano antes de desenhar a conversão.
- **Token pessoal:** tudo é criado como o dono do token; decidir de quem será o token.
- **Campos personalizados por lista:** ids/opções variam; resolver sempre pela lista de destino e validar na configuração se as listas de criação têm os campos.
- **Volume de tarefas:** paginação e sync incremental (por `date_updated`) para não estourar tempo/limite na Vercel.
- **Sync agendada na Vercel Hobby:** limitação de frequência; usar Supabase `pg_cron`/Edge Function ou plano Pro.
- **RLS:** testar políticas com dois usuários diferentes para não vazar dados entre sessões.

## 13. Perguntas em aberto (necessárias para construir)

1. **Plano do ClickUp** atual (Free, Unlimited, Business, Business Plus, Enterprise)?
2. **Token do ClickUp:** quem vai gerar? (recomendado: admin ou usuário dedicado do workspace; será salvo como variável de ambiente na Vercel)
3. **Listas/espaços a monitorar** e a lista padrão para criar tarefas (nomes/links).
4. **Supabase e Vercel:** já existem projetos/contas? Quem cria? Precisaremos de: URL e anon key do Supabase, service role key, token ClickUp e team id.
5. **Login:** e-mail + senha com convite (recomendado) ou link mágico/Google?
6. **Campos `Clientes x Produtos` e `Produtos`:** são do tipo lista suspensa (dropdown) ou etiquetas (labels)? Confirmar os nomes exatos e exemplos de opções (além de `Acip - Eobra` e `Eobra`).
7. **Conversão de lembrete:** ao converter, criar também a solicitação vinculada automaticamente (checkbox marcado por padrão)?
8. **Vínculo de usuários:** cada pessoa da equipe já tem usuário no ClickUp para ligarmos ao perfil (para "Minhas tarefas" e responsável padrão)?

## 14. Próximo passo

Validar este documento; com as respostas da seção 13, iniciar a Fase 0 (projeto Next.js + Supabase + schema + login) e a Fase 1 neste diretório.
