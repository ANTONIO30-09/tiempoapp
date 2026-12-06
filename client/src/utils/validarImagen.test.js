import { describe, it, expect } from 'vitest';
import { validarImagen } from './validarImagen';

function archivo({ type = 'image/jpeg', size = 1024 } = {}) {
  return { type, size };
}

describe('validarImagen', () => {
  it('acepta jpeg, png y webp dentro del límite de tamaño', () => {
    expect(validarImagen(archivo({ type: 'image/jpeg' }))).toBeNull();
    expect(validarImagen(archivo({ type: 'image/png' }))).toBeNull();
    expect(validarImagen(archivo({ type: 'image/webp' }))).toBeNull();
  });

  it('rechaza tipos de archivo no permitidos', () => {
    expect(validarImagen(archivo({ type: 'application/pdf' }))).toMatch(/jpg, png o webp/i);
    expect(validarImagen(archivo({ type: 'image/gif' }))).toMatch(/jpg, png o webp/i);
  });

  it('rechaza archivos de más de 5 MB', () => {
    expect(validarImagen(archivo({ size: 5 * 1024 * 1024 + 1 }))).toMatch(/5 mb/i);
  });

  it('acepta un archivo de exactamente 5 MB', () => {
    expect(validarImagen(archivo({ size: 5 * 1024 * 1024 }))).toBeNull();
  });
});
