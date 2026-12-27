---
type: community
cohesion: 0.22
members: 11
---

# Env & Supabase Client

**Cohesion:** 0.22 - loosely connected
**Members:** 11 nodes

## Members
- [[@supabasessr]] - concept - package.json
- [[@supabasessr@0.12.7]] - code - package.json
- [[APP_TIMEZONE]] - code - lib/env.ts
- [[client.ts]] - code - lib/supabase/client.ts
- [[config]] - code - proxy.ts
- [[createClient()]] - code - lib/supabase/client.ts
- [[env.ts]] - code - lib/env.ts
- [[hasClickUpEnv()]] - code - lib/env.ts
- [[hasSupabaseEnv()]] - code - lib/env.ts
- [[proxy()]] - code - proxy.ts
- [[proxy.ts]] - code - proxy.ts

## Live Query (requires Dataview plugin)

```dataview
TABLE source_file, type FROM #community/Env__Supabase_Client
SORT file.name ASC
```

## Connections to other communities
- 2 edges to [[_COMMUNITY_Auth & Client Actions]]
- 2 edges to [[_COMMUNITY_Config & Setup]]

## Top bridge nodes
- [[@supabasessr]] - degree 5, connects to 2 communities
- [[proxy.ts]] - degree 6, connects to 1 community
- [[@supabasessr@0.12.7]] - degree 2, connects to 1 community