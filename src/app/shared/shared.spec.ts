import { apiErrorMessage } from './api-error';
import { TimeAgoPipe } from './time-ago.pipe';

describe('apiErrorMessage', () => {
  it('should translate the messages of the API', () => {
    const error = { status: 409, error: { message: 'Email already in use' } };

    expect(apiErrorMessage(error, 'Falhou.')).toBe('Este e-mail já está cadastrado.');
  });

  it('should not show an unknown message in English', () => {
    const error = { status: 409, error: { message: 'Something new' } };

    expect(apiErrorMessage(error, 'Falhou.')).toBe('Falhou.');
    expect(apiErrorMessage(undefined, 'Falhou.')).toBe('Falhou.');
  });

  it('should explain when the server is unreachable', () => {
    expect(apiErrorMessage({ status: 0, error: null }, 'Falhou.')).toContain('Sem conexão');
  });
});

describe('TimeAgoPipe', () => {
  const ago = (seconds: number) =>
    new TimeAgoPipe().transform(new Date(Date.now() - seconds * 1000).toISOString());

  it('should use the largest whole unit', () => {
    expect(ago(20)).toBe('agora');
    expect(ago(60)).toBe('há 1 minuto');
    expect(ago(3 * 3600 + 1800)).toBe('há 3 horas');
    expect(ago(49 * 3600)).toBe('há 2 dias');
  });

  it('should have no text without a date', () => {
    expect(new TimeAgoPipe().transform(null)).toBe('');
  });
});
