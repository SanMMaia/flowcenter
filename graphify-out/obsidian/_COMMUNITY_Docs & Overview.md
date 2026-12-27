---
type: community
cohesion: 0.15
members: 17
---

# Docs & Overview

**Cohesion:** 0.15 - loosely connected
**Members:** 17 nodes

## Members
- [[Auth server actions]] - code - lib/actions/auth.ts
- [[Browser Supabase client]] - code - lib/supabase/client.ts
- [[ClickUp integration]] - document - docs/escopo-mvp.md
- [[Client server actions]] - code - lib/actions/clients.ts
- [[Datetime formatting]] - code - lib/format.ts
- [[Environment helpers]] - code - lib/env.ts
- [[FlowCenter app]] - document - docs/escopo-mvp.md
- [[Home redirect to hoje]] - code - app/page.tsx
- [[MVP scope doc]] - document - docs/escopo-mvp.md
- [[Profile server action]] - code - lib/actions/profile.ts
- [[Proxysession middleware]] - code - proxy.ts
- [[Reminder server actions]] - code - lib/actions/reminders.ts
- [[Request server actions]] - code - lib/actions/requests.ts
- [[Server Supabase client]] - code - lib/supabase/server.ts
- [[Shared typesconstants]] - code - lib/types.ts
- [[Supabase]] - code - lib/supabase/server.ts
- [[Supabase init migration]] - code - supabase/migrations/20261227000000_init.sql

## Live Query (requires Dataview plugin)

```dataview
TABLE source_file, type FROM #community/Docs__Overview
SORT file.name ASC
```
