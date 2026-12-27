export const REQUEST_TYPES = {
  correcao: "Correção",
  novo_recurso: "Novo recurso",
  duvida: "Dúvida",
  melhoria: "Melhoria/Configuração",
  outro: "Outro",
} as const;
export type RequestType = keyof typeof REQUEST_TYPES;

export const REQUEST_STATUSES = {
  novo: "Novo",
  em_analise: "Em análise",
  aguardando_dev: "Aguardando dev",
  em_desenvolvimento: "Em desenvolvimento",
  aguardando_cliente: "Aguardando cliente",
  resolvido: "Resolvido",
  cancelado: "Cancelado",
} as const;
export type RequestStatus = keyof typeof REQUEST_STATUSES;

export const OPEN_STATUSES: RequestStatus[] = [
  "novo",
  "em_analise",
  "aguardando_dev",
  "em_desenvolvimento",
  "aguardando_cliente",
];

export const PRIORITIES = {
  urgente: "Urgente",
  alta: "Alta",
  normal: "Normal",
  baixa: "Baixa",
} as const;
export type Priority = keyof typeof PRIORITIES;

export const RETURN_ORIGINS = {
  cliente: "Cliente",
  dev: "Dev/Equipe",
  suporte: "Suporte",
  sistema: "Sistema",
} as const;
export type ReturnOrigin = keyof typeof RETURN_ORIGINS;

export const REMINDER_STATUSES = {
  pendente: "Pendente",
  concluido: "Concluído",
  convertido: "Convertido",
  arquivado: "Arquivado",
} as const;
export type ReminderStatus = keyof typeof REMINDER_STATUSES;

export function optionsOf<T extends Record<string, string>>(
  map: T,
): { value: keyof T & string; label: string }[] {
  return Object.entries(map).map(([value, label]) => ({
    value: value as keyof T & string,
    label,
  }));
}

// ---------------------------------------------------------------------------
// Linhas do banco (formato retornado pelo Supabase)
// ---------------------------------------------------------------------------
export type ProfileRow = {
  id: string;
  nome: string;
  email: string | null;
  papel: "admin" | "membro";
  clickup_user_id: string | null;
  ativo: boolean;
};

export type ClientRow = {
  id: string;
  nome: string;
  contato_nome: string | null;
  contato_email: string | null;
  contato_telefone: string | null;
  observacoes: string | null;
  clickup_client_product_option: string | null;
  ativo: boolean;
  created_at: string;
  updated_at: string;
};

export type RequestRow = {
  id: string;
  numero: number;
  client_id: string | null;
  titulo: string;
  descricao: string | null;
  tipo: RequestType;
  modulo: string | null;
  prioridade: Priority;
  status: RequestStatus;
  responsavel_id: string | null;
  proximo_retorno_em: string | null;
  ultimo_retorno_em: string | null;
  clickup_task_id: string | null;
  clickup_list_id: string | null;
  clickup_url: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
  resolvido_em: string | null;
};

export type RequestWithRefs = RequestRow & {
  clientes: { id?: string; nome: string } | null;
  responsavel?: { nome: string } | null;
};

export type RequestReturnRow = {
  id: string;
  request_id: string;
  origem: ReturnOrigin;
  conteudo: string;
  ocorrido_em: string;
  autor_id: string | null;
  created_at: string;
  autor?: { nome: string } | null;
};

export type ReminderRow = {
  id: string;
  titulo: string;
  notas: string | null;
  lembrar_em: string | null;
  status: ReminderStatus;
  client_id: string | null;
  request_id: string | null;
  responsavel_id: string | null;
  clickup_task_id: string | null;
  clickup_list_id: string | null;
  clickup_url: string | null;
  convertido_em: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
};

export type ReminderWithRefs = ReminderRow & {
  clientes?: { nome: string } | null;
  requests?: { id: string; numero: number; titulo: string } | null;
};

export type ClickUpTaskRow = {
  task_id: string;
  list_id: string | null;
  nome: string;
  status_nome: string | null;
  status_tipo: string | null;
  vence_em: string | null;
  url: string | null;
  mudou_desde_ultima_sync: boolean;
};

export type FormState = {
  error?: string;
  success?: string;
  /** timestamp para o formulário saber que houve sucesso e limpar os campos */
  ts?: number;
};

export const INITIAL_FORM_STATE: FormState = {};
