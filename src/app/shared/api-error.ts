const MESSAGES: Record<string, string> = {
  'Email already in use': 'Este e-mail já está cadastrado.',
  'Incorrect email address or password.': 'E-mail ou senha incorretos.',
  'Your session is missing or has expired. Please log in again.':
    'Sua sessão expirou. Entre novamente.',
  'Access denied: You do not have the necessary privileges to perform this action.':
    'Você não tem permissão para fazer isso.',
  'You do not have permission to access the data for this call.':
    'Você não tem acesso a este chamado.',
  'You do not have permission to view the messages in this ticket.':
    'Você não tem acesso a este chamado.',
  "You are not permitted to interact with another customer's call.":
    'Você não tem acesso a este chamado.',
  'Clients are not allowed to create internal notes.':
    'Clientes não podem criar notas internas.',
  'You have reached the limit of open tickets. Please wait for support to resolve your current requests.':
    'Você atingiu o limite de 5 chamados sem solução. Aguarde o suporte resolver algum deles.',
  'Administrators act as managers and cannot be assigned to resolve tickets.':
    'Gestores não podem assumir chamados.',
  'It is not possible to assign support to a ticket that has already been closed.':
    'Este chamado já foi resolvido. Reabra-o para assumir.',
  'It is not possible to add messages to a ticket that has already been closed.':
    'Este chamado já foi resolvido e não recebe novas mensagens.',
  'It is not possible to change the priority of a closed ticket.':
    'Este chamado já foi resolvido. Reabra-o para mudar a prioridade.',
  'The ticket is now closed. It can only be modified again if it is reopened (OPEN).':
    'Este chamado já foi resolvido. Para continuar, mude a situação para Aberto.',
  'A ticket must be assigned to a support agent before it can be resolved.':
    'Alguém do suporte precisa assumir o chamado antes de ele ser resolvido.',
  'You can only resume tickets that are waiting for your response.':
    'Este chamado não está aguardando sua resposta.',
  'The data conflicts with an existing record.': 'Já existe um registro com esses dados.',
};

const STATUS_MESSAGES: Record<number, string> = {
  0: 'Sem conexão com o servidor. Tente novamente em instantes.',
  403: 'Você não tem permissão para fazer isso.',
  500: 'O servidor encontrou um erro. Tente novamente em instantes.',
  502: 'O servidor está fora do ar. Tente novamente em instantes.',
  503: 'O servidor está fora do ar. Tente novamente em instantes.',
  504: 'O servidor está fora do ar. Tente novamente em instantes.',
};

export function apiErrorMessage(error: any, fallback: string): string {
  return MESSAGES[error?.error?.message] ?? STATUS_MESSAGES[error?.status] ?? fallback;
}
