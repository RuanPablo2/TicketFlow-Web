export const STATUS_LABELS: Record<string, string> = {
  OPEN: 'Aberto',
  IN_PROGRESS: 'Em andamento',
  WAITING_CUSTOMER: 'Aguardando cliente',
  RESOLVED: 'Resolvido',
};

export const PRIORITY_LABELS: Record<string, string> = {
  LOW: 'Baixa',
  MEDIUM: 'Média',
  HIGH: 'Alta',
  URGENT: 'Urgente',
};

export const CATEGORY_LABELS: Record<string, string> = {
  BUG: 'Erro',
  ACCESS: 'Acesso',
  FINANCE: 'Financeiro',
  QUESTION: 'Dúvida',
};

export const ROLE_LABELS: Record<string, string> = {
  CLIENT: 'Cliente',
  SUPPORT: 'Suporte',
  ADMIN: 'Gestor',
};

export const cssName = (value: string) => value.toLowerCase().replaceAll('_', '-');
