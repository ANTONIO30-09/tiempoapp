import { describe, it, expect, beforeEach, vi } from 'vitest';
import api, { TOKEN_KEY, USUARIO_KEY, EVENTO_NO_AUTORIZADO } from './api';

function manejadorRechazo() {
  return api.interceptors.response.handlers[0].rejected;
}

describe('api — interceptor de respuesta 401', () => {
  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem(TOKEN_KEY, 'jwt-expirado');
    localStorage.setItem(USUARIO_KEY, JSON.stringify({ id: '1' }));
  });

  it('limpia el localStorage y dispara el evento global ante un 401', async () => {
    const listener = vi.fn();
    window.addEventListener(EVENTO_NO_AUTORIZADO, listener);

    const error = { response: { status: 401 } };
    await expect(manejadorRechazo()(error)).rejects.toBe(error);

    expect(localStorage.getItem(TOKEN_KEY)).toBeNull();
    expect(localStorage.getItem(USUARIO_KEY)).toBeNull();
    expect(listener).toHaveBeenCalledTimes(1);

    window.removeEventListener(EVENTO_NO_AUTORIZADO, listener);
  });

  it('no dispara el evento ni limpia el storage ante otros códigos de error', async () => {
    const listener = vi.fn();
    window.addEventListener(EVENTO_NO_AUTORIZADO, listener);

    const error = { response: { status: 500 } };
    await expect(manejadorRechazo()(error)).rejects.toBe(error);

    expect(localStorage.getItem(TOKEN_KEY)).toBe('jwt-expirado');
    expect(listener).not.toHaveBeenCalled();

    window.removeEventListener(EVENTO_NO_AUTORIZADO, listener);
  });

  it('no rompe si el error no tiene response (ej. error de red)', async () => {
    const error = new Error('Network Error');
    await expect(manejadorRechazo()(error)).rejects.toBe(error);
  });
});
