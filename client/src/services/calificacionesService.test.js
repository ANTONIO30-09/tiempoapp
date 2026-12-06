import { describe, it, expect, vi, beforeEach } from 'vitest';
import api from './api';
import * as calificacionesService from './calificacionesService';

vi.mock('./api', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
  },
}));

describe('calificacionesService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('crear', () => {
    it('hace POST a /api/calificaciones con los datos', async () => {
      const datos = { transaccion_id: 't1', puntaje: 5, comentario: 'Genial' };
      const creada = { id: 'c1', ...datos };
      api.post.mockResolvedValueOnce({ data: creada });

      const resultado = await calificacionesService.crear(datos);

      expect(api.post).toHaveBeenCalledWith('/api/calificaciones', datos);
      expect(resultado).toEqual(creada);
    });

    it('propaga el error 409 si ya fue calificada', async () => {
      const error = new Error('Conflict');
      api.post.mockRejectedValueOnce(error);

      await expect(calificacionesService.crear({})).rejects.toThrow('Conflict');
    });
  });

  describe('listarRecibidas', () => {
    it('hace GET a /api/calificaciones/usuario/:id y devuelve data', async () => {
      const respuesta = { calificaciones: [{ id: 'c1' }], promedio: 4.5, total: 2 };
      api.get.mockResolvedValueOnce({ data: respuesta });

      const resultado = await calificacionesService.listarRecibidas('u1');

      expect(api.get).toHaveBeenCalledWith('/api/calificaciones/usuario/u1');
      expect(resultado).toEqual(respuesta);
    });
  });

  describe('listarEmitidas', () => {
    it('hace GET a /api/calificaciones/usuario/:id/emitidas y devuelve data', async () => {
      const lista = [{ id: 'c1' }];
      api.get.mockResolvedValueOnce({ data: lista });

      const resultado = await calificacionesService.listarEmitidas('u1');

      expect(api.get).toHaveBeenCalledWith('/api/calificaciones/usuario/u1/emitidas');
      expect(resultado).toEqual(lista);
    });
  });

  describe('actualizar', () => {
    it('hace PUT a /api/calificaciones/:id con los datos', async () => {
      const datos = { puntaje: 3 };
      const actualizada = { id: 'c1', ...datos };
      api.put.mockResolvedValueOnce({ data: actualizada });

      const resultado = await calificacionesService.actualizar('c1', datos);

      expect(api.put).toHaveBeenCalledWith('/api/calificaciones/c1', datos);
      expect(resultado).toEqual(actualizada);
    });

    it('propaga el error 403 si no es el autor', async () => {
      const error = new Error('Forbidden');
      api.put.mockRejectedValueOnce(error);

      await expect(calificacionesService.actualizar('c1', {})).rejects.toThrow('Forbidden');
    });
  });

  describe('eliminar', () => {
    it('hace DELETE a /api/calificaciones/:id y devuelve la respuesta', async () => {
      const respuesta = { mensaje: 'Calificación eliminada correctamente.' };
      api.delete.mockResolvedValueOnce({ data: respuesta });

      const resultado = await calificacionesService.eliminar('c1');

      expect(api.delete).toHaveBeenCalledWith('/api/calificaciones/c1');
      expect(resultado).toEqual(respuesta);
    });

    it('propaga el error 404 si no existe', async () => {
      const error = new Error('Not found');
      api.delete.mockRejectedValueOnce(error);

      await expect(calificacionesService.eliminar('x')).rejects.toThrow('Not found');
    });
  });
});
