/* eslint-disable @typescript-eslint/no-explicit-any */
export function actionErrorHandler(error: unknown) {
    const errx:any = error
    console.log('-->actionErrorHandler', errx?.response?.data || errx?.response ||  errx)
    let isRedirect = false;
    interface AxiosError {
      code?: string;
      response?: {
        data?: {
          message?: string;
          code?: number,
          error_code?: string,
          exit?: string
        };
      };
    }
    if (typeof error === 'object' && error !== null && 'digest' in error) {
      const digest = (error as { digest?: string }).digest;
      isRedirect = typeof digest === 'string' && digest.startsWith('NEXT_REDIRECT');
    }
    if (isRedirect) {
      return {
        data: null,
        error: 'Session expired',
        code: 'SESSION_EXPIRED',
      };
    }
    const err = error as AxiosError;
    // console.log('-->actionErrorHandler', err.response?.data?.body)
    const code = typeof error === 'object' && error !== null && 'response' in error && err.response?.data?.error_code ? err.response!.data!.error_code! : typeof error === 'object' && error !== null && 'response' in error && err.response?.data?.message ? err.response!.data!.message! : "An unexpected error occurred"
    return {
      code: code,
      error: typeof error === 'object' && error !== null && 'response' in error && err.response?.data?.message
        ? err.response!.data!.message!
        : "An unexpected error occurred",
      data: null
    }
}