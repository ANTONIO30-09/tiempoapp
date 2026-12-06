import { describe, it, expect, vi, beforeEach } from 'vitest';
import api from './api';
import * as multimediaService from './multimediaService';

vi.mock('./api', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
  },
}));

function archivoFalso() {
  return new File(['contenido'], 'foto.jpg', { type: 'image/jpeg' });
}

describe('multimediaService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('subirAvatar', () => {
    it('hace POST multipart a /api/usuarios/:id/avatar con el archivo en el campo "avatar"', async () => {
      const usuarioActualizado = { id: 'u1', avatar_url: 'https://cloudinary.example/foto.jpg' };
      api.post.mockResolvedValueOnce({ data: usuarioActualizado });

      const resultado = await multimediaService.subirAvatar('u1', archivoFalso());

      expect(api.post).toHaveBeenCalledTimes(1);
      const [url, formData, config] = api.post.mock.calls[0];
      expect(url).toBe('/api/usuarios/u1/avatar');
      expect(formData.get('avatar')).toBeInstanceOf(File);
      expect(config).toEqual({ headers: { 'Content-Type': undefined } });
      expect(resultado).toEqual(usuarioActualizado);
    });

    it('propaga el error si la subida falla', async () => {
      api.post.mockRejectedValueOnce(new Error('boom'));
      await expect(multimediaService.subirAvatar('u1', archivoFalso())).rejects.toThrow('boom');
    });
  });

  describe('eliminarAvatar', () => {
    it('hace DELETE a /api/usuarios/:id/avatar', async () => {
      const respuesta = { id: 'u1', avatar_url: null };
      api.delete.mockResolvedValueOnce({ data: respuesta });

      const resultado = await multimediaService.eliminarAvatar('u1');

      expect(api.delete).toHaveBeenCalledWith('/api/usuarios/u1/avatar');
      expect(resultado).toEqual(respuesta);
    });
  });

  describe('subirImagenPublicacion', () => {
    it('hace POST multipart a /api/publicaciones/:id/imagen con el archivo en el campo "imagen"', async () => {
      const publicacionActualizada = { id: 'p1', imagen_url: 'https://cloudinary.example/p.jpg' };
      api.post.mockResolvedValueOnce({ data: publicacionActualizada });

      const resultado = await multimediaService.subirImagenPublicacion('p1', archivoFalso());

      const [url, formData, config] = api.post.mock.calls[0];
      expect(url).toBe('/api/publicaciones/p1/imagen');
      expect(formData.get('imagen')).toBeInstanceOf(File);
      expect(config).toEqual({ headers: { 'Content-Type': undefined } });
      expect(resultado).toEqual(publicacionActualizada);
    });
  });

  describe('eliminarImagenPublicacion', () => {
    it('hace DELETE a /api/publicaciones/:id/imagen', async () => {
      const respuesta = { id: 'p1', imagen_url: null };
      api.delete.mockResolvedValueOnce({ data: respuesta });

      const resultado = await multimediaService.eliminarImagenPublicacion('p1');

      expect(api.delete).toHaveBeenCalledWith('/api/publicaciones/p1/imagen');
      expect(resultado).toEqual(respuesta);
    });
  });
});
