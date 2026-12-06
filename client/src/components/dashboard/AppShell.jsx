import React, { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import logo from '../../assets/logo.png';

const ENLACES = [
  { to: '/', label: 'Inicio', fin: true },
  { to: '/publicaciones', label: 'Publicaciones' },
  { to: '/creditos', label: 'Créditos' },
  { to: '/calificaciones', label: 'Calificaciones' },
  { to: '/perfil', label: 'Perfil' },
];

const enlaceClase = ({ isActive }) =>
  `block border-l-2 px-4 py-2.5 font-mono text-xs uppercase tracking-wide transition ${
    isActive
      ? 'border-lime-400 bg-surface text-white'
      : 'border-transparent text-zinc-400 hover:border-lime-400/40 hover:bg-surface hover:text-zinc-200'
  }`;

function ContenidoNav({ onNavegar }) {
  return (
    <nav className="flex flex-col py-4">
      {ENLACES.map((e) => (
        <NavLink key={e.to} to={e.to} end={e.fin} className={enlaceClase} onClick={onNavegar}>
          {e.label}
        </NavLink>
      ))}
    </nav>
  );
}

function BloqueUsuario({ usuario, onSalir }) {
  const iniciales = `${usuario?.nombre?.[0] || ''}${usuario?.apellido?.[0] || ''}`.toUpperCase();
  return (
    <div className="border-t border-edge p-4">
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden border-2 border-violet-600 bg-violet-700/20 font-display text-xs font-bold text-violet-300">
          {usuario?.avatar_url ? (
            <img src={usuario.avatar_url} alt="" className="h-full w-full object-cover" />
          ) : (
            <span>{iniciales || '?'}</span>
          )}
        </div>
        <p className="min-w-0 truncate text-sm text-zinc-300">{usuario?.nombre || 'Tú'}</p>
      </div>
      <button
        type="button"
        onClick={onSalir}
        className="mt-3 w-full text-left font-mono text-xs uppercase tracking-wide text-zinc-500 transition hover:text-pink-400 active:scale-[0.97]"
      >
        Salir
      </button>
    </div>
  );
}

export default function AppShell() {
  const { usuario, logout } = useAuth();
  const navigate = useNavigate();
  const [cajonAbierto, setCajonAbierto] = useState(false);

  function manejarLogout() {
    setCajonAbierto(false);
    logout();
    navigate('/');
  }

  return (
    <div className="flex min-h-screen">
      {/* Sidebar fijo (escritorio): pegado a la ventana, nunca crece con el
          contenido de la página, así el bloque de usuario siempre queda visible. */}
      <aside className="hidden lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-60 lg:shrink-0 lg:flex-col lg:border-r-2 lg:border-violet-600 lg:bg-blueprint">
        <Link to="/" className="group flex items-center gap-2 px-4 py-4">
          <img
            src={logo}
            alt=""
            className="h-8 w-8 object-contain transition-transform duration-300 group-hover:rotate-180"
          />
          <span className="font-display text-base font-extrabold tracking-tight text-white">
            TIEMPO<span className="text-violet-400">APP</span>
          </span>
        </Link>
        <div className="flex-1 overflow-y-auto">
          <ContenidoNav />
        </div>
        <BloqueUsuario usuario={usuario} onSalir={manejarLogout} />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Barra superior (móvil) */}
        <header className="flex items-center justify-between border-b-2 border-violet-600 bg-ink px-4 py-3 lg:hidden">
          <button
            type="button"
            onClick={() => setCajonAbierto(true)}
            aria-label="Abrir menú"
            className="px-1 py-1 text-xl leading-none text-white transition active:scale-90"
          >
            ☰
          </button>
          <Link to="/" className="flex items-center gap-2">
            <img src={logo} alt="" className="h-7 w-7 object-contain" />
            <span className="font-display text-sm font-extrabold tracking-tight text-white">
              TIEMPO<span className="text-violet-400">APP</span>
            </span>
          </Link>
          <div className="w-7" />
        </header>

        {/* Cajón de navegación (móvil) */}
        {cajonAbierto && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <div
              className="drawer-fondo absolute inset-0 bg-black/60"
              onClick={() => setCajonAbierto(false)}
              aria-hidden="true"
            />
            <div className="drawer-panel absolute inset-y-0 left-0 flex w-64 flex-col border-r-2 border-violet-600 bg-blueprint">
              <div className="flex items-center justify-between px-4 py-4">
                <span className="font-display text-base font-extrabold tracking-tight text-white">
                  TIEMPO<span className="text-violet-400">APP</span>
                </span>
                <button
                  type="button"
                  onClick={() => setCajonAbierto(false)}
                  aria-label="Cerrar menú"
                  className="px-2 py-1 text-lg leading-none text-white transition active:scale-90"
                >
                  ×
                </button>
              </div>
              <ContenidoNav onNavegar={() => setCajonAbierto(false)} />
              <div className="mt-auto">
                <BloqueUsuario usuario={usuario} onSalir={manejarLogout} />
              </div>
            </div>
          </div>
        )}

        <main className="flex-1 px-4 py-6 lg:px-8 lg:py-8">
          <Outlet />
        </main>
        <footer className="py-4 text-center text-xs text-zinc-600">
          TIEMPOAPP — UNIFRANZ, PGM-611, 2026
        </footer>
      </div>
    </div>
  );
}
