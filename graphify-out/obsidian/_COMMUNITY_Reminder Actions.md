---
type: community
cohesion: 0.33
members: 11
---

# Reminder Actions

**Cohesion:** 0.33 - loosely connected
**Members:** 11 nodes

## Members
- [[archiveReminderAction()]] - code - lib/actions/reminders.ts
- [[completeReminderAction()]] - code - lib/actions/reminders.ts
- [[createReminderAction()]] - code - lib/actions/reminders.ts
- [[parseLocalInputToISO()]] - code - lib/format.ts
- [[reminders.ts]] - code - lib/actions/reminders.ts
- [[reopenReminderAction()]] - code - lib/actions/reminders.ts
- [[revalidateReminderPaths()]] - code - lib/actions/reminders.ts
- [[snoozeReminderAction()]] - code - lib/actions/reminders.ts
- [[textOrNull()_1]] - code - lib/actions/reminders.ts
- [[updateReminderById()]] - code - lib/actions/reminders.ts
- [[uuidSchema]] - code - lib/actions/reminders.ts

## Live Query (requires Dataview plugin)

```dataview
TABLE source_file, type FROM #community/Reminder_Actions
SORT file.name ASC
```

## Connections to other communities
- 7 edges to [[_COMMUNITY_Auth & Client Actions]]
- 2 edges to [[_COMMUNITY_Date Formatting]]
- 2 edges to [[_COMMUNITY_Request Actions]]
- 1 edge to [[_COMMUNITY_Types & Constants]]
- 1 edge to [[_COMMUNITY_Config & Setup]]

## Top bridge nodes
- [[reminders.ts]] - degree 17, connects to 4 communities
- [[parseLocalInputToISO()]] - degree 5, connects to 2 communities
- [[updateReminderById()]] - degree 7, connects to 1 community
- [[createReminderAction()]] - degree 5, connects to 1 community
- [[snoozeReminderAction()]] - degree 3, connects to 1 community