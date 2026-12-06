import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import * as creditosService from '../services/creditosService';
import * as calificacionesService from '../services/calificacionesService';
import * as publicacionesService from '../services/publicacionesService';
import SimuladorTrueque from '../components/landing/SimuladorTrueque';
import BentoConfianza from '../components/landing/BentoConfianza';
import MuroOfertas from '../components/landing/MuroOfertas';
import FaqAcordeon from '../components/landing/FaqAcordeon';
import { BOTON_SECUNDARIO } from '../styles/brutal';

const FEED_TICKER = [
  { horas: 2, a: 'Marta', skillA: 'Diseño Web', b: 'Diego', skillB: 'Clases de Inglés' },
  { horas: 1, a: 'Jorge', skillA: 'Soporte Técnico', b: 'Camila', skillB: 'Edición de Video' },
  { horas: 3, a: 'Valeria', skillA: 'Asesoría Legal', b: 'Lucas', skillB: 'Jardinería' },
  { horas: 1, a: 'Ana', skillA: 'Fotografía', b: 'Luis', skillB: 'Mecánica de Bicis' },
  { horas: 2, a: 'Sofía', skillA: 'Diseño de Logo', b: 'Carlos', skillB: 'Clases de Guitarra' },
];

function TickerTelemetria() {
  return (
    <div className="overflow-hidden border-y border-zinc-800 bg-ink py-2.5">
      <div className="marquee-track">
        {[0, 1].map((copia) => (
          <div key={copia} className="flex items-center">
            {FEED_TICKER.map((t, i) => (
              <span key={`${copia}-${i}`} className="inline-flex items-center gap-2 whitespace-nowrap pr-10">
                <span className="ticker-punto h-1.5 w-1.5 rounded-full bg-lime-400" />
                <span className="font-mono text-xs sm:text-sm text-zinc-400">
                  <span className="font-bold text-lime-400 tabular-nums">
                    [ +{String(t.horas).padStart(2, '0')}:00 HRS ]
                  </span>{' '}
                  {t.a} <span className="text-zinc-600">({t.skillA})</span>{' '}
                  <span className="text-zinc-600">↔</span> {t.b}{' '}
                  <span className="text-zinc-600">({t.skillB})</span>
                </span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

const ETIQUETAS_RAPIDAS = ['Diseño Web', 'Inglés', 'Reparaciones', 'Excel', 'Fotografía', 'Jardinería'];

function BarraBusqueda() {
  const navigate = useNavigate();
  const [consulta, setConsulta] = useState('');

  const etiquetasFiltradas = useMemo(() => {
    const q = consulta.trim().toLowerCase();
    if (!q) return ETIQUETAS_RAPIDAS;
    return ETIQUETAS_RAPIDAS.filter((e) => e.toLowerCase().includes(q));
  }, [consulta]);

  function manejarSubmit(e) {
    e.preventDefault();
    navigate('/registro');
  }

  return (
    <form onSubmit={manejarSubmit} className="mt-8">
      <div className="flex border-2 border-violet-600 bg-surface transition-colors focus-within:border-lime-400">
        <input
          type="text"
          value={consulta}
          onChange={(e) => setConsulta(e.target.value)}
          placeholder="¿Qué necesitas aprender o resolver hoy?"
          className="flex-1 min-w-0 bg-transparent px-4 py-3 text-sm text-white placeholder:text-zinc-500 focus:outline-none"
        />
        <button
          type="submit"
          className="shrink-0 px-4 font-mono text-xs font-bold uppercase text-ink bg-lime-400 transition-transform hover:bg-lime-300 active:scale-95"
        >
          Buscar
        </button>
      </div>
      <div className="flex flex-wrap gap-2 mt-3">
        {etiquetasFiltradas.map((e) => (
          <button
            key={e}
            type="button"
            onClick={() => setConsulta(e)}
            className="font-mono text-[11px] text-zinc-400 border border-edge px-2 py-1 transition-colors hover:border-lime-400 hover:text-lime-400"
          >
            #{e.replace(/\s+/g, '')}
          </button>
        ))}
        {etiquetasFiltradas.length === 0 && (
          <p className="text-xs text-zinc-600">Sin coincidencias — igual puedes publicarlo tú.</p>
        )}
      </div>
    </form>
  );
}

export default function Home() {
  const { autenticado, usuario } = useAuth();
  const [saldo, setSaldo] = useState(null);
  const [promedio, setPromedio] = useState(null);
  const [recientes, setRecientes] = useState([]);
  const [cargandoRecientes, setCargandoRecientes] = useState(true);

  useEffect(() => {
    if (!autenticado || !usuario?.id) return;
    let activo = true;
    creditosService
      .saldo()
      .then((d) => activo && setSaldo(d.creditos_tiempo))
      .catch(() => {});
    calificacionesService
      .listarRecibidas(usuario.id)
      .then((d) => activo && setPromedio(d?.promedio ?? 0))
      .catch(() => {});
    publicacionesService
      .listar()
      .then((data) => activo && setRecientes(Array.isArray(data) ? data.slice(0, 4) : []))
      .catch(() => {})
      .finally(() => activo && setCargandoRecientes(false));
    return () => {
      activo = false;
    };
  }, [autenticado, usuario?.id]);

  if (autenticado) {
    return (
      <section className="max-w-5xl mx-auto">
        <p className="font-mono text-xs text-violet-400 tracking-widest mb-2">
          HOLA, {(usuario?.nombre || '').toUpperCase()}
        </p>
        <h1 className="font-display text-3xl font-bold text-white mb-8">
          ¿Qué necesitas hoy?
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-6 items-start">
          <div className="space-y-4">
            <Link
              to="/publicaciones"
              className="group block bg-surface border-2 border-violet-600 p-6 transition-colors hover:border-lime-400"
            >
              <p className="font-mono text-[11px] text-zinc-500 tracking-widest mb-1">EXPLORAR</p>
              <h2 className="font-display text-xl font-bold text-white">
                Publicaciones de servicios
              </h2>
              <p className="text-sm text-zinc-400 mt-1 max-w-md">
                Encuentra quién ofrece lo que buscas, o publica tu propio talento para que alguien más te encuentre.
              </p>
              <p className="font-mono text-xs text-violet-300 mt-4 group-hover:text-lime-400 transition-colors">
                Ver publicaciones
              </p>
            </Link>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Link
                to="/creditos"
                className="block bg-surface border border-edge border-l-4 border-l-lime-400 p-5 transition-colors hover:border-lime-400"
              >
                <p className="font-mono text-[11px] text-zinc-500 tracking-widest mb-1">BALANCE</p>
                <div className="flex items-end justify-between gap-2">
                  <h2 className="font-semibold text-white">Mis créditos</h2>
                  <span className="font-mono text-lg font-bold tabular-nums text-lime-400">
                    {saldo === null ? '…' : `${saldo}H`}
                  </span>
                </div>
              </Link>

              <Link
                to="/calificaciones"
                className="block bg-surface border border-edge border-l-4 border-l-amber-400 p-5 transition-colors hover:border-lime-400"
              >
                <p className="font-mono text-[11px] text-zinc-500 tracking-widest mb-1">REPUTACIÓN</p>
                <div className="flex items-end justify-between gap-2">
                  <h2 className="font-semibold text-white">Calificaciones</h2>
                  <span className="font-mono text-lg font-bold tabular-nums text-amber-400">
                    {promedio === null ? '…' : promedio > 0 ? `★ ${promedio}` : '—'}
                  </span>
                </div>
              </Link>

              <Link
                to="/perfil"
                className="flex items-center justify-between gap-2 bg-surface border border-edge border-l-4 border-l-violet-500 p-5 transition-colors hover:border-lime-400"
              >
                <div>
                  <p className="font-mono text-[11px] text-zinc-500 tracking-widest mb-1">CUENTA</p>
                  <h2 className="font-semibold text-white">Mi perfil</h2>
                </div>
                <div className="h-8 w-8 shrink-0 overflow-hidden border border-violet-500/50 bg-violet-700/20 flex items-center justify-center font-mono text-[10px] font-bold text-violet-300">
                  {usuario?.avatar_url ? (
                    <img src={usuario.avatar_url} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <span>{(usuario?.nombre?.[0] || '') + (usuario?.apellido?.[0] || '')}</span>
                  )}
                </div>
              </Link>
            </div>
          </div>

          <aside className="bg-surface border border-edge p-5">
            <p className="font-mono text-[11px] text-zinc-500 tracking-widest mb-1">COMUNIDAD</p>
            <h2 className="font-display text-base font-bold text-white mb-4">Recién publicado</h2>

            {cargandoRecientes && (
              <p className="text-xs text-zinc-500" role="status">
                Cargando...
              </p>
            )}

            {!cargandoRecientes && recientes.length === 0 && (
              <p className="text-xs text-zinc-500">Todavía no hay publicaciones en la comunidad.</p>
            )}

            {!cargandoRecientes && recientes.length > 0 && (
              <div className="divide-y divide-edge">
                {recientes.map((pub) => (
                  <Link
                    key={pub.id}
                    to="/publicaciones"
                    className="group block py-3 first:pt-0 last:pb-0"
                  >
                    <p className="text-sm text-white truncate group-hover:text-lime-400 transition-colors">
                      {pub.titulo}
                    </p>
                    <div className="flex items-center justify-between gap-2 mt-1">
                      <p className="text-xs text-zinc-500 truncate">
                        {pub.autor ? `${pub.autor.nombre} ${pub.autor.apellido}`.trim() : 'Alguien'}
                        {pub.ciudad ? ` · ${pub.ciudad}` : ''}
                      </p>
                      <span className="shrink-0 font-mono text-[11px] font-bold bg-lime-400 text-ink px-1.5 py-0.5">
                        {pub.horas_estimadas}H
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}

            <Link
              to="/publicaciones"
              className="mt-4 block font-mono text-xs uppercase tracking-wide text-violet-300 hover:text-lime-400 transition-colors"
            >
              Ver todas las publicaciones
            </Link>
          </aside>
        </div>
      </section>
    );
  }

  return (
    <div className="-mx-4 bg-blueprint">
      {/* 1. Hero interactivo: búsqueda en vivo a la izquierda, simulador de trueque a la derecha */}
      <section className="max-w-5xl mx-auto px-4 pt-16 pb-10 grid grid-cols-1 lg:grid-cols-[1.15fr_1fr] gap-14 items-start">
        <div>
          <p className="font-mono text-xs text-violet-400 tracking-widest mb-4">
            BANCO DE TIEMPO · COCHABAMBA
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-white leading-[1.08]">
            Tu tiempo es la única moneda
            <br />
            <span className="text-lime-400">que no se devalúa.</span>
          </h1>
          <p className="mt-5 text-lg text-zinc-400 max-w-md">
            Cambia una hora de lo que sabes hacer por una hora de lo que necesitas. Sin
            plata de por medio.
          </p>

          <BarraBusqueda />

          <Link to="/registro" className={`${BOTON_SECUNDARIO} mt-6 inline-block`}>
            Crear cuenta
          </Link>
        </div>

        <SimuladorTrueque />
      </section>

      {/* 2. Ticker de telemetría en vivo */}
      <TickerTelemetria />

      {/* 3. Bento grid de confianza y producto real */}
      <BentoConfianza />

      {/* 4. Muro de ofertas estilo ticket de trueque */}
      <MuroOfertas />

      {/* 5. FAQ técnico */}
      <FaqAcordeon />
    </div>
  );
}
