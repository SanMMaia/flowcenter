---
type: community
cohesion: 0.19
members: 21
---

# Auth & Client Actions

**Cohesion:** 0.19 - loosely connected
**Members:** 21 nodes

## Members
- [[FormState]] - code - lib/types.ts
- [[Home()]] - code - app/page.tsx
- [[auth.ts]] - code - lib/actions/auth.ts
- [[clientSchema]] - code - lib/actions/clients.ts
- [[clients.ts]] - code - lib/actions/clients.ts
- [[createClient()_1]] - code - lib/supabase/server.ts
- [[createClientAction()]] - code - lib/actions/clients.ts
- [[next]] - concept - package.json
- [[next.config.ts]] - code - next.config.ts
- [[nextConfig]] - code - next.config.ts
- [[page.tsx]] - code - app/page.tsx
- [[parseClientForm()]] - code - lib/actions/clients.ts
- [[profile.ts]] - code - lib/actions/profile.ts
- [[revalidateClientPaths()]] - code - lib/actions/clients.ts
- [[server.ts]] - code - lib/supabase/server.ts
- [[signIn()]] - code - lib/actions/auth.ts
- [[signOut()]] - code - lib/actions/auth.ts
- [[textOrNull()]] - code - lib/actions/clients.ts
- [[toggleClientActiveAction()]] - code - lib/actions/clients.ts
- [[updateClientAction()]] - code - lib/actions/clients.ts
- [[updateProfileAction()]] - code - lib/actions/profile.ts

## Live Query (requires Dataview plugin)

```dataview
TABLE source_file, type FROM #community/Auth__Client_Actions
SORT file.name ASC
```

## Connections to other communities
- 9 edges to [[_COMMUNITY_Request Actions]]
- 7 edges to [[_COMMUNITY_Reminder Actions]]
- 4 edges to [[_COMMUNITY_Types & Constants]]
- 3 edges to [[_COMMUNITY_Config & Setup]]
- 2 edges to [[_COMMUNITY_Env & Supabase Client]]
- 1 edge to [[_COMMUNITY_Root Layout]]

## Top bridge nodes
- [[next]] - degree 12, connects to 5 communities
- [[server.ts]] - degree 8, connects to 3 communities
- [[FormState]] - degree 6, connects to 3 communities
- [[createClient()_1]] - degree 20, connects to 2 communities
- [[clients.ts]] - degree 13, connects to 2 communities