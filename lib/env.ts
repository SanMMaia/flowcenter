export function hasSupabaseEnv(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  );
}

export function hasClickUpEnv(): boolean {
  return Boolean(
    process.env.CLICKUP_API_TOKEN && process.env.CLICKUP_TEAM_ID,
  );
}

export const APP_TIMEZONE = "America/Sao_Paulo";
