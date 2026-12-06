import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { BOTON_PRIMARIO, CAMPO_TERMINAL, ALERTA_ERROR } from '../styles/brutal';

export default function FormularioLogin() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mostrarPassword, setMostrarPassword] = useState(false);
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  async function manejarSubmit(e) {
    e.preventDefault();
    setError('');

    if (!email || !password) {
      setError('Email y contraseña son obligatorios.');
      return;
    }

    setEnviando(true);
    try {
      await login({ email: email.trim(), password });
      navigate('/perfil');
    } catch (err) {
      const msg = err?.response?.data?.mensaje || 'Credenciales inválidas.';
      setError(msg);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <form
      onSubmit={manejarSubmit}
      className="space-y-5 max-w-md w-full bg-surface border-2 border-violet-600 shadow-[8px_8px_0_0_#000000] p-7 pt-0"
    >
      <div className="-mx-7 mb-5 flex items-center gap-2 border-b-2 border-edge bg-surface-2 px-4 py-2.5">
        <span className="h-2.5 w-2.5 rounded-full bg-pink-500" />
        <span className="h-2.5 w-2.5 rounded-full bg-lime-400" />
        <span className="h-2.5 w-2.5 rounded-full bg-violet-500" />
        <span className="ml-2 font-mono text-[11px] text-zinc-500">
          // TERMINAL_DE_ACCESO [1HR = 1HR]
        </span>
      </div>

      <h2 className="font-display text-2xl font-bold text-white">Iniciar sesión</h2>

      {error && (
        <p role="alert" className={ALERTA_ERROR}>
          {error}
        </p>
      )}

      <label className="block">
        <span className="text-sm text-zinc-300">Email</span>
        <input
          type="email"
          name="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="tu@email.com"
          className={CAMPO_TERMINAL}
        />
      </label>

      <label className="block">
        <span className="text-sm text-zinc-300">Contraseña</span>
        <div className="relative">
          <input
            type={mostrarPassword ? 'text' : 'password'}
            name="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className={`${CAMPO_TERMINAL} pr-16`}
          />
          <button
            type="button"
            onClick={() => setMostrarPassword((v) => !v)}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 font-mono text-[10px] font-bold uppercase tracking-wide text-zinc-500 hover:text-lime-400 transition-colors"
          >
            {mostrarPassword ? 'Ocultar' : 'Mostrar'}
          </button>
        </div>
      </label>

      <button type="submit" disabled={enviando} className={`${BOTON_PRIMARIO} w-full disabled:opacity-50`}>
        {enviando ? 'Ingresando...' : 'Ingresar'}
      </button>

      <p className="text-sm text-zinc-400 text-center">
        ¿No tienes cuenta? <Link to="/registro" className="text-lime-400 hover:underline">Regístrate</Link>
      </p>
    </form>
  );
}
