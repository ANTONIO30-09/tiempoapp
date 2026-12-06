import React from 'react';
import { Link, NavLink } from 'react-router-dom';
import logo from '../assets/logo.png';

// Solo se muestra cuando NO hay sesión (landing, login, registro):
// el área autenticada usa su propia navegación en AppShell.
const enlaceClase = ({ isActive }) =>
  `font-mono text-xs uppercase tracking-wide px-3 py-1.5 border-b-2 transition ${
    isActive
      ? 'border-lime-400 text-white'
      : 'border-transparent text-zinc-400 hover:text-lime-400 hover:border-lime-400/40'
  }`;

export default function Navbar() {
  return (
    <header className="bg-ink border-b-2 border-violet-600">
      <nav className="max-w-4xl mx-auto flex items-center justify-between px-4 py-3">
        <Link to="/" className="group flex items-center gap-2">
          <img
            src={logo}
            alt=""
            className="h-8 w-8 object-contain transition-transform duration-300 group-hover:rotate-180"
          />
          <span className="font-display text-lg font-extrabold tracking-tight text-white">
            TIEMPO<span className="text-violet-400">APP</span>
          </span>
        </Link>

        <div className="flex items-center gap-1">
          <NavLink to="/" end className={enlaceClase}>
            Inicio
          </NavLink>
          <NavLink to="/login" className={enlaceClase}>
            Ingresar
          </NavLink>
          <NavLink to="/registro" className={enlaceClase}>
            Registrarme
          </NavLink>
        </div>
      </nav>
    </header>
  );
}
