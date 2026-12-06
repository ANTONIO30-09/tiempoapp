import React, { useState } from 'react';
import * as calificacionesService from '../services/calificacionesService';
import EstrellasPuntaje from './EstrellasPuntaje';

const COMENTARIO_MAX = 500;

export default function FormularioCalificacion({
  transaccionId = null,
  calificacionInicial = null,
  receptorNombre = null,
  onExito,
  onCancelar,
}) {
  const esEdicion = Boolean(calificacionInicial);

  const [puntaje, setPuntaje] = useState(calificacionInicial?.puntaje || 0);
  const [comentario, setComentario] = useState(calificacionInicial?.comentario || '');
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  async function manejarSubmit(e) {
    e.preventDefault();
    setError('');

    if (!Number.isInteger(puntaje) || puntaje < 1 || puntaje > 5) {
      setError('Selecciona un puntaje entre 1 y 5 estrellas.');
      return;
    }

    const comentarioLimpio = comentario.trim();
    if (comentarioLimpio.length > COMENTARIO_MAX) {
      setError(`El comentario no puede superar los ${COMENTARIO_MAX} caracteres.`);
      return;
    }

    setEnviando(true);
    try {
      const resultado = esEdicion
        ? await calificacionesService.actualizar(calificacionInicial.id, {
            puntaje,
            comentario: comentarioLimpio || null,
          })
        : await calificacionesService.crear({
            transaccion_id: transaccionId,
            puntaje,
            comentario: comentarioLimpio || null,
          });
      onExito(resultado);
    } catch (err) {
      const msg =
        err?.response?.data?.mensaje ||
        (esEdicion ? 'No se pudo actualizar la calificación.' : 'No se pudo crear la calificación.');
      setError(msg);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <form
      onSubmit={manejarSubmit}
      className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm space-y-4"
    >
      <h3 className="text-lg font-semibold text-gray-900">
        {esEdicion ? 'Editar calificación' : 'Calificar'}
        {!esEdicion && receptorNombre ? ` a ${receptorNombre}` : ''}
      </h3>

      {error && (
        <p role="alert" className="text-sm text-red-600 bg-red-50 p-2 rounded">
          {error}
        </p>
      )}

      <div className="block">
        <span className="text-sm text-gray-700">Puntaje</span>
        <div className="mt-1">
          <EstrellasPuntaje valor={puntaje} onCambiar={setPuntaje} tamano="text-2xl" />
        </div>
      </div>

      <label className="block">
        <span className="text-sm text-gray-700">Comentario (opcional)</span>
        <textarea
          value={comentario}
          onChange={(e) => setComentario(e.target.value)}
          rows={3}
          maxLength={COMENTARIO_MAX}
          placeholder="Cuéntanos cómo fue la experiencia"
          className="mt-1 w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <span className="text-xs text-gray-400">
          {comentario.trim().length}/{COMENTARIO_MAX}
        </span>
      </label>

      <div className="flex gap-2">
        <button
          type="submit"
          disabled={enviando}
          className="flex-1 bg-indigo-600 text-white py-2 rounded hover:bg-indigo-700 disabled:opacity-50"
        >
          {enviando ? 'Guardando...' : esEdicion ? 'Guardar cambios' : 'Enviar calificación'}
        </button>
        <button
          type="button"
          onClick={onCancelar}
          disabled={enviando}
          className="px-4 py-2 border border-gray-300 rounded text-gray-700 hover:bg-gray-50"
        >
          Cancelar
        </button>
      </div>
    </form>
  );
}
