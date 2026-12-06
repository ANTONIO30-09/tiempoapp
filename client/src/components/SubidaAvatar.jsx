import React, { useRef, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import * as multimediaService from '../services/multimediaService';
import { validarImagen } from '../utils/validarImagen';

export default function SubidaAvatar() {
  const { usuario, actualizarPerfil } = useAuth();
  const inputRef = useRef(null);
  const [error, setError] = useState('');
  const [subiendo, setSubiendo] = useState(false);

  function abrirSelector() {
    inputRef.current?.click();
  }

  async function manejarArchivo(e) {
    const archivo = e.target.files?.[0];
    e.target.value = '';
    if (!archivo) return;
    setError('');

    const errorValidacion = validarImagen(archivo);
    if (errorValidacion) {
      setError(errorValidacion);
      return;
    }

    setSubiendo(true);
    try {
      const actualizado = await multimediaService.subirAvatar(usuario.id, archivo);
      actualizarPerfil(actualizado);
    } catch (err) {
      setError(err?.response?.data?.mensaje || 'No se pudo subir la imagen.');
    } finally {
      setSubiendo(false);
    }
  }

  async function manejarQuitar() {
    setError('');
    setSubiendo(true);
    try {
      const actualizado = await multimediaService.eliminarAvatar(usuario.id);
      actualizarPerfil(actualizado);
    } catch (err) {
      setError(err?.response?.data?.mensaje || 'No se pudo quitar la imagen.');
    } finally {
      setSubiendo(false);
    }
  }

  if (!usuario) return null;

  const iniciales = `${usuario.nombre?.[0] || ''}${usuario.apellido?.[0] || ''}`.toUpperCase();

  return (
    <div className="flex items-center gap-4">
      <div className="h-16 w-16 rounded-full overflow-hidden bg-indigo-100 flex items-center justify-center text-indigo-700 font-semibold text-lg shrink-0">
        {usuario.avatar_url ? (
          <img src={usuario.avatar_url} alt="Avatar" className="h-full w-full object-cover" />
        ) : (
          <span>{iniciales || '?'}</span>
        )}
      </div>

      <div className="space-y-1">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={abrirSelector}
            disabled={subiendo}
            className="text-sm font-semibold px-3 py-1.5 rounded border border-indigo-200 text-indigo-700 hover:bg-indigo-50 transition disabled:opacity-50"
          >
            {subiendo ? 'Subiendo...' : usuario.avatar_url ? 'Cambiar foto' : 'Subir foto'}
          </button>
          {usuario.avatar_url && (
            <button
              type="button"
              onClick={manejarQuitar}
              disabled={subiendo}
              className="text-sm font-semibold px-3 py-1.5 rounded border border-red-200 text-red-700 hover:bg-red-50 transition disabled:opacity-50"
            >
              Quitar
            </button>
          )}
        </div>
        {error && (
          <p role="alert" className="text-xs text-red-600">
            {error}
          </p>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={manejarArchivo}
        className="hidden"
        aria-label="Subir avatar"
      />
    </div>
  );
}
