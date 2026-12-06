import { useEffect, useRef, useState } from 'react';
import { preguntar } from '../services/chatbotService';
import { BOTON_PRIMARIO_SM } from '../styles/brutal';
import avatarBot from '../assets/avatar-bot.png';

const MAX_CHARS = 500;
const SUGERENCIAS = [
  '¿Qué es TIEMPOAPP?',
  '¿Cómo intercambio habilidades?',
  '¿Cómo transfiero horas?',
];
const BIENVENIDA = {
  role: 'assistant',
  content: '¡Hola! Soy el asistente de TIEMPOAPP. Pregúntame cómo usar la plataforma o cómo intercambiar habilidades.',
  bienvenida: true,
};

export default function ChatbotWidget() {
  const [abierto, setAbierto] = useState(false);
  const [mensajes, setMensajes] = useState([BIENVENIDA]);
  const [texto, setTexto] = useState('');
  const [enviando, setEnviando] = useState(false);
  const finRef = useRef(null);

  useEffect(() => {
    finRef.current?.scrollIntoView?.({ behavior: 'smooth' });
  }, [mensajes, abierto, enviando]);

  async function enviar(contenido) {
    const msg = contenido.trim();
    if (!msg || enviando) return;

    const historial = mensajes
      .filter((m) => !m.bienvenida && !m.error)
      .slice(-10)
      .map(({ role, content }) => ({ role, content }));

    setMensajes((prev) => [...prev, { role: 'user', content: msg }]);
    setTexto('');
    setEnviando(true);
    try {
      const respuesta = await preguntar(msg, historial);
      setMensajes((prev) => [...prev, { role: 'assistant', content: respuesta }]);
    } catch (err) {
      const detalle = err?.response?.data?.mensaje || 'No pude responder ahora. Intenta de nuevo.';
      setMensajes((prev) => [...prev, { role: 'assistant', content: detalle, error: true }]);
    } finally {
      setEnviando(false);
    }
  }

  function manejarSubmit(e) {
    e.preventDefault();
    enviar(texto);
  }

  if (!abierto) {
    return (
      <button
        type="button"
        onClick={() => setAbierto(true)}
        aria-label="Abrir asistente"
        className="chat-lanzador fixed bottom-4 right-4 z-50 h-16 w-16 overflow-hidden rounded-full border-2 border-black bg-violet-700 shadow-[4px_4px_0_0_#000000] focus:outline-none focus:ring-2 focus:ring-lime-400"
      >
        <img src={avatarBot} alt="" className="h-full w-full object-cover" />
      </button>
    );
  }

  return (
    <section
      aria-label="Asistente de TIEMPOAPP"
      className="chat-panel fixed bottom-4 right-4 z-50 flex h-[30rem] w-[calc(100vw-2rem)] max-w-sm flex-col overflow-hidden border-2 border-violet-600 bg-surface shadow-[8px_8px_0_0_#000000]"
    >
      <header className="flex items-center gap-3 border-b-2 border-violet-600 bg-violet-700 px-4 py-3 text-white">
        <img
          src={avatarBot}
          alt=""
          className="h-9 w-9 shrink-0 border border-black bg-ink object-cover"
        />
        <div className="min-w-0 flex-1">
          <p className="font-mono text-[10px] text-violet-200 tracking-widest">ASISTENTE</p>
          <p className="font-display text-sm font-bold truncate">TIEMPOAPP</p>
        </div>
        <button
          type="button"
          onClick={() => setAbierto(false)}
          aria-label="Cerrar asistente"
          className="px-2 py-1 text-lg leading-none transition hover:bg-violet-600 active:scale-90"
        >
          ×
        </button>
      </header>

      <div className="flex-1 space-y-3 overflow-y-auto bg-ink px-3 py-3" aria-live="polite">
        {mensajes.map((m, i) => (
          <div
            key={i}
            className={`flex items-end gap-2 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            {m.role === 'assistant' && (
              <img
                src={avatarBot}
                alt=""
                className="h-6 w-6 shrink-0 border border-edge bg-surface object-cover"
              />
            )}
            <p
              className={`max-w-[78%] whitespace-pre-wrap border px-3 py-2 text-sm ${
                m.role === 'user'
                  ? 'border-black bg-violet-700 text-white'
                  : m.error
                  ? 'border-red-500/30 bg-red-500/10 text-red-400'
                  : 'border-edge bg-surface-2 text-zinc-200'
              }`}
            >
              {m.content}
            </p>
          </div>
        ))}

        {mensajes.length === 1 && (
          <div className="flex flex-wrap gap-2 pl-8 pt-1">
            {SUGERENCIAS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => enviar(s)}
                className="border border-violet-500/40 bg-surface px-2.5 py-1 font-mono text-[11px] uppercase text-violet-300 transition hover:border-lime-400 hover:text-lime-300 active:scale-[0.97]"
              >
                {s}
              </button>
            ))}
          </div>
        )}

        {enviando && (
          <div className="flex items-end gap-2">
            <img
              src={avatarBot}
              alt=""
              className="h-6 w-6 shrink-0 border border-edge bg-surface object-cover"
            />
            <div
              role="status"
              aria-label="El asistente está escribiendo"
              className="flex items-center gap-1 border border-edge bg-surface-2 px-3 py-2.5"
            >
              <span className="chat-punto h-1.5 w-1.5 bg-lime-400" style={{ animationDelay: '0ms' }} />
              <span className="chat-punto h-1.5 w-1.5 bg-lime-400" style={{ animationDelay: '150ms' }} />
              <span className="chat-punto h-1.5 w-1.5 bg-lime-400" style={{ animationDelay: '300ms' }} />
            </div>
          </div>
        )}
        <div ref={finRef} />
      </div>

      <form onSubmit={manejarSubmit} className="flex gap-2 border-t border-edge bg-surface p-3">
        <input
          type="text"
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          maxLength={MAX_CHARS}
          placeholder="Escribe tu pregunta…"
          aria-label="Mensaje"
          className="flex-1 border border-edge bg-surface-2 px-3 py-2 text-sm text-white focus:border-violet-500 focus:outline-none focus:ring-1 focus:ring-violet-500"
        />
        <button type="submit" disabled={enviando || !texto.trim()} className={BOTON_PRIMARIO_SM}>
          Enviar
        </button>
      </form>
    </section>
  );
}
