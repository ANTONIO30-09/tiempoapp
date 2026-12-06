// Botones "físicos": al hover/active se desplazan y la sombra dura se encoge,
// simulando que el botón se presiona. Usado en Home, Login y Registro.
const BOTON_BASE =
  'font-mono font-bold uppercase text-sm px-6 py-3 border-2 inline-block text-center ' +
  'transition-transform duration-100 hover:translate-x-1 hover:translate-y-1 ' +
  'active:translate-x-1 active:translate-y-1';

export const BOTON_PRIMARIO =
  `${BOTON_BASE} bg-lime-400 text-ink border-black ` +
  'shadow-[6px_6px_0_0_#000000] hover:shadow-[2px_2px_0_0_#000000] active:shadow-[2px_2px_0_0_#000000]';

export const BOTON_SECUNDARIO =
  `${BOTON_BASE} bg-transparent text-violet-300 border-violet-500 ` +
  'shadow-[6px_6px_0_0_#6D28D9] hover:bg-violet-700/10 hover:shadow-[2px_2px_0_0_#6D28D9] active:shadow-[2px_2px_0_0_#6D28D9]';

// Vocabulario de las pantallas internas (app): sin sombras duras, solo bordes.
// La única sombra que sobrevive aquí es la de los botones "físicos" de arriba.
export const CAMPO =
  'mt-1 w-full border border-edge bg-surface-2 px-3 py-2 text-sm text-white ' +
  'focus:outline-none focus:ring-2 focus:ring-violet-500';

export const ETIQUETA_CAMPO = 'text-sm text-zinc-300';

// Inputs de Login/Registro: fondo más oscuro que la tarjeta (inset, "aquí se
// escribe"), con el borde encendiéndose en lima al enfocar en vez del violeta
// genérico — reserva el lima para la acción de iniciar sesión / registrarse.
export const CAMPO_TERMINAL =
  'mt-1 w-full border-2 border-edge bg-ink px-3 py-2 text-sm text-white ' +
  'placeholder:text-zinc-600 focus:outline-none focus:border-lime-400 transition-colors';

export const ALERTA_ERROR =
  'text-sm text-red-400 bg-red-500/10 border border-red-500/30 p-2.5';

export const ALERTA_EXITO =
  'text-sm text-green-400 bg-green-500/10 border border-green-500/30 p-2.5';

// Botón fantasma: acciones secundarias dentro de una tarjeta (editar, quitar, subir foto).
// active:scale-[0.97] es la confirmación táctil de que el clic se registró.
const FANTASMA_BASE =
  'text-sm font-semibold px-3 py-1.5 border transition disabled:opacity-50 ' +
  'active:scale-[0.97]';
export const BOTON_FANTASMA_VIOLETA = `${FANTASMA_BASE} border-violet-500/40 text-violet-300 hover:bg-violet-700/20`;
export const BOTON_FANTASMA_ROJO = `${FANTASMA_BASE} border-red-500/40 text-red-400 hover:bg-red-500/10`;
export const BOTON_FANTASMA_NEUTRO = `${FANTASMA_BASE} border-edge text-zinc-300 hover:bg-surface-2`;

// Variante compacta del botón primario: acciones en línea donde el "físico" de 6 puntas
// de BOTON_PRIMARIO pesaría demasiado (el envío del chat, un botón dentro de una fila).
export const BOTON_PRIMARIO_SM =
  'font-mono font-bold uppercase text-xs px-3 py-2 border-2 border-black bg-lime-400 text-ink ' +
  'inline-block text-center transition-transform duration-100 ' +
  'hover:translate-x-0.5 hover:translate-y-0.5 active:translate-x-0.5 active:translate-y-0.5 ' +
  'shadow-[3px_3px_0_0_#000000] hover:shadow-[1px_1px_0_0_#000000] active:shadow-[1px_1px_0_0_#000000] ' +
  'disabled:opacity-50';

// Monto en horas: siempre mono + tabular-nums, como un sello de cajero.
export const SELLO_POSITIVO = 'font-mono text-xs font-bold tabular-nums bg-lime-400 text-ink px-1.5 py-0.5';
export const SELLO_NEGATIVO = 'font-mono text-xs font-bold tabular-nums bg-pink-500/15 text-pink-300 px-1.5 py-0.5 border border-pink-500/30';
