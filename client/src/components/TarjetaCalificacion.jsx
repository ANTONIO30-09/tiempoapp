import React from 'react';
import EstrellasPuntaje from './EstrellasPuntaje';

function nombreCompleto(persona) {
  if (!persona) return null;
  return `${persona.nombre || ''} ${persona.apellido || ''}`.trim() || null;
}

export default function TarjetaCalificacion({
  calificacion,
  persona,
  etiquetaPersona,
  onEditar,
  onEliminar,
}) {
  if (!calificacion) return null;

  const nombre = nombreCompleto(persona);
  const fecha = calificacion.created_at
    ? new Date(calificacion.created_at).toLocaleDateString('es-BO')
    : null;

  return (
    <article className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm space-y-2">
      <header className="flex items-start justify-between gap-3 flex-wrap">
        <div>
          <EstrellasPuntaje valor={calificacion.puntaje} />
          {nombre && (
            <p className="text-xs text-gray-500 mt-1">
              {etiquetaPersona} {nombre}
            </p>
          )}
        </div>
        {fecha && <span className="text-xs text-gray-400">{fecha}</span>}
      </header>

      {calificacion.comentario && (
        <p className="text-sm text-gray-700 whitespace-pre-line">{calificacion.comentario}</p>
      )}

      {(onEditar || onEliminar) && (
        <footer className="flex gap-2 pt-2 border-t border-gray-100">
          {onEditar && (
            <button
              type="button"
              onClick={() => onEditar(calificacion)}
              className="text-sm font-semibold px-3 py-1.5 rounded border border-indigo-200 text-indigo-700 hover:bg-indigo-50 transition"
            >
              Editar
            </button>
          )}
          {onEliminar && (
            <button
              type="button"
              onClick={() => onEliminar(calificacion)}
              className="text-sm font-semibold px-3 py-1.5 rounded border border-red-200 text-red-700 hover:bg-red-50 transition"
            >
              Eliminar
            </button>
          )}
        </footer>
      )}
    </article>
  );
}
