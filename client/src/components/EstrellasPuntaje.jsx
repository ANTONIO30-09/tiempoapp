import React from 'react';

const PUNTAJES = [1, 2, 3, 4, 5];

export default function EstrellasPuntaje({ valor = 0, onCambiar = null, tamano = 'text-xl' }) {
  const editable = typeof onCambiar === 'function';

  return (
    <div
      role={editable ? 'radiogroup' : 'img'}
      aria-label={editable ? 'Seleccionar puntaje' : `Puntaje: ${valor} de 5`}
      className="flex items-center gap-1"
    >
      {PUNTAJES.map((n) => {
        const activa = n <= valor;
        const comun = `${tamano} leading-none ${activa ? 'text-amber-400' : 'text-zinc-700'}`;

        if (!editable) {
          return (
            <span key={n} className={comun}>
              ★
            </span>
          );
        }

        return (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={n === valor}
            aria-label={`${n} ${n === 1 ? 'estrella' : 'estrellas'}`}
            onClick={() => onCambiar(n)}
            className={`${comun} hover:text-amber-400 hover:scale-125 active:scale-95 transition-transform`}
          >
            ★
          </button>
        );
      })}
    </div>
  );
}
