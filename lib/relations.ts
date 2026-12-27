/**
 * Em embeds do PostgREST (Supabase), relações many-to-one chegam como objeto,
 * mas o tipo gerado sem schema inference aparece como array.
 * `one()` aceita os dois formatos e devolve sempre o objeto (ou null).
 */
export function one<T>(value: T | T[] | null | undefined): T | null {
  if (Array.isArray(value)) return value[0] ?? null;
  return value ?? null;
}

export type MaybeArray<T> = T | T[] | null | undefined;
