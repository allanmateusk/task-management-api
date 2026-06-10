import type { ApiErrorResponse } from '../types/api';

export function getErrorMessage(error: unknown): string {
  const apiError = error as ApiErrorResponse;

  if (Array.isArray(apiError?.data?.message)) {
    return apiError.data.message.join(', ');
  }

  if (apiError?.data?.message) {
    return apiError.data.message;
  }

  if (apiError?.error) {
    return apiError.error;
  }

  return 'Nao foi possivel concluir a acao.';
}
