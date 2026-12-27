# Graph Report - flowcenter  (2026-12-27)

## Corpus Check
- Corpus is ~8,484 words - fits in a single context window. You may not need a graph.

## Summary
- 201 nodes · 286 edges · 21 communities (11 shown, 10 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 4 edges (avg confidence: 0.5)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- Config & Setup
- Auth & Client Actions
- Types & Constants
- TS Config
- Docs & Overview
- Request Actions
- Date Formatting
- Reminder Actions
- Env & Supabase Client
- Root Layout
- Tooling Config
- Global Styles
- Setup Notice
- Graphify Detect
- cn Helper
- File Icon
- Globe Icon
- Next.js Logo
- Vercel Logo
- Window Icon
- README

## God Nodes (most connected - your core abstractions)
1. `createClient()` - 20 edges
2. `compilerOptions` - 16 edges
3. `next` - 12 edges
4. `updateReminderById()` - 7 edges
5. `revalidateRequestPaths()` - 6 edges
6. `FormState` - 6 edges
7. `Server Supabase client` - 6 edges
8. `createReminderAction()` - 5 edges
9. `spDateKey()` - 5 edges
10. `parseLocalInputToISO()` - 5 edges

## Surprising Connections (you probably didn't know these)
- `Home redirect to /hoje` --references--> `FlowCenter app`  [INFERRED]
  app/page.tsx → docs/escopo-mvp.md
- `MVP scope doc` --references--> `Supabase`  [EXTRACTED]
  docs/escopo-mvp.md → lib/supabase/server.ts
- `Proxy/session middleware` --conceptually_related_to--> `Supabase`  [EXTRACTED]
  proxy.ts → lib/supabase/server.ts
- `Supabase init migration` --implements--> `Supabase`  [EXTRACTED]
  supabase/migrations/20261227000000_init.sql → lib/supabase/server.ts
- `proxy()` --calls--> `hasSupabaseEnv()`  [EXTRACTED]
  proxy.ts → lib/env.ts

## Import Cycles
- None detected.

## Communities (21 total, 10 thin omitted)

### Community 0 - "Config & Setup"
Cohesion: 0.05
Nodes (44): eslintConfig, dependencies, clsx@^2.1.1, date-fns@^4.4.0, lucide-react@^1.96.0, next@16.5.3, react@19.3.1, react-dom@19.3.1 (+36 more)

### Community 1 - "Auth & Client Actions"
Cohesion: 0.19
Nodes (14): signIn(), signOut(), clientSchema, createClientAction(), parseClientForm(), revalidateClientPaths(), textOrNull(), toggleClientActiveAction() (+6 more)

### Community 2 - "Types & Constants"
Cohesion: 0.10
Nodes (19): ClickUpTaskRow, ClientRow, INITIAL_FORM_STATE, OPEN_STATUSES, PRIORITIES, Priority, ProfileRow, REMINDER_STATUSES (+11 more)

### Community 3 - "TS Config"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 4 - "Docs & Overview"
Cohesion: 0.15
Nodes (17): Home redirect to /hoje, ClickUp integration, MVP scope doc, FlowCenter app, Supabase init migration, Auth server actions, Client server actions, Profile server action (+9 more)

### Community 5 - "Request Actions"
Cohesion: 0.20
Nodes (14): addReturnAction(), clearNextReturnAction(), createRequestAction(), createRequestSchema, ORIGIN_VALUES, PRIORITY_VALUES, REQUEST_TYPE_VALUES, revalidateRequestPaths() (+6 more)

### Community 6 - "Date Formatting"
Cohesion: 0.21
Nodes (9): formatDate(), formatSmartDateTime(), isoToInputValue(), relativeDay(), SP_TZ, spDateKey(), spDatePlusDays(), spTimeKey() (+1 more)

### Community 7 - "Reminder Actions"
Cohesion: 0.33
Nodes (10): archiveReminderAction(), completeReminderAction(), createReminderAction(), reopenReminderAction(), revalidateReminderPaths(), snoozeReminderAction(), textOrNull(), updateReminderById() (+2 more)

### Community 8 - "Env & Supabase Client"
Cohesion: 0.22
Nodes (6): APP_TIMEZONE, hasSupabaseEnv(), @supabase/ssr@^0.12.7, config, proxy(), @supabase/ssr

### Community 9 - "Root Layout"
Cohesion: 0.33
Nodes (3): geistMono, geistSans, metadata

### Community 10 - "Tooling Config"
Cohesion: 0.50
Nodes (4): ESLint config, Next.js config, Package manifest, TypeScript config

## Knowledge Gaps
- **19 isolated node(s):** `Graphify detect scan`, `Global CSS (Tailwind)`, `Root Layout`, `Home redirect to /hoje`, `SetupNotice component` (+14 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 91 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **10 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `Auth & Client Actions` to `Config & Setup`, `Request Actions`, `Reminder Actions`, `Env & Supabase Client`, `Root Layout`?**
  _High betweenness centrality (0.219) - this node is a cross-community bridge._
- **What connects `Graphify detect scan`, `Global CSS (Tailwind)`, `Root Layout` to the rest of the system?**
  _19 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Config & Setup` be split into smaller, more focused modules?**
  _Cohesion score 0.054693877551020405 - nodes in this community are weakly interconnected._
- **Why does `zod` connect `Config & Setup` to `Auth & Client Actions`, `Request Actions`, `Reminder Actions`?**
  _High betweenness centrality (0.085) - this node is a cross-community bridge._
- **Should `Types & Constants` be split into smaller, more focused modules?**
  _Cohesion score 0.09523809523809523 - nodes in this community are weakly interconnected._
- **Why does `dependencies` connect `Config & Setup` to `Env & Supabase Client`?**
  _High betweenness centrality (0.037) - this node is a cross-community bridge._
- **Should `TS Config` be split into smaller, more focused modules?**
  _Cohesion score 0.10526315789473684 - nodes in this community are weakly interconnected._