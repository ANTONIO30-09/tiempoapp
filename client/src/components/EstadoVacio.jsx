import React from 'react';

// Caja de estado vacío compartida: un borde punteado la distingue de una
// tarjeta con contenido real (borde sólido), en vez de repetir el mismo
// párrafo gris suelto en cada pantalla.
export default function EstadoVacio({ titulo, children }) {
  return (
    <div className="border border-dashed border-edge px-5 py-10 text-center">
      <p className="font-mono text-lg text-zinc-700 mb-2">∅</p>
      <p className="text-sm font-semibold text-zinc-300">{titulo}</p>
      {children && <p className="text-xs text-zinc-500 mt-1 max-w-xs mx-auto">{children}</p>}
    </div>
  );
}
