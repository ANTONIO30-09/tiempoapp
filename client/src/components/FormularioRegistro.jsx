import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { BOTON_PRIMARIO, CAMPO_TERMINAL, ALERTA_ERROR } from '../styles/brutal';

const estadoInicial = {
  nombre: '',
  apellido: '',
  email: '',
  password: '',
};

export default function FormularioRegistro() {
  const { registro } = useAuth();
  const navigate = useNavigate();
  const [datos, setDatos] = useState(estadoInicial);
  const [mostrarPassword, setMostrarPassword] = useState(false);
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  function manejarCambio(e) {
    const { name, value } = e.target;
    setDatos((prev) => ({ ...prev, [name]: value }));
  }

  async function manejarSubmit(e) {
    e.preventDefault();
    setError('');

    if (!datos.nombre || !datos.apellido || !datos.email || !datos.password) {
      setError('Nombre, apellido, email y contraseña son obligatorios.');
      return;
    }
    if (datos.password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres.');
      return;
    }

    setEnviando(true);
    try {
      await registro({
        nombre: datos.nombre.trim(),
        apellido: datos.apellido.trim(),
        email: datos.email.trim(),
        password: datos.password,
      });
      navigate('/perfil');
    } catch (err) {
      const msg = err?.response?.data?.mensaje || 'No se pudo completar el registro.';
      setError(msg);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <form
      onSubmit={manejarSubmit}
      className="space-y-4 max-w-md w-full bg-surface border-2 border-violet-600 shadow-[8px_8px_0_0_#000000] p-7 pt-0"
    >
      <div className="-mx-7 mb-5 flex items-center gap-2 border-b-2 border-edge bg-surface-2 px-4 py-2.5">
        <span className="h-2.5 w-2.5 rounded-full bg-pink-500" />
        <span className="h-2.5 w-2.5 rounded-full bg-lime-400" />
        <span className="h-2.5 w-2.5 rounded-full bg-violet-500" />
        <span className="ml-2 font-mono text-[11px] text-zinc-500">
          // REGISTRO_DE_NODO [NUEVO]
        </span>
      </div>

      <h2 className="font-display text-2xl font-bold text-white">Crear cuenta</h2>

      {error && (
        <p role="alert" className={ALERTA_ERROR}>
          {error}
        </p>
      )}

      <div className="grid grid-cols-2 gap-3">
        <label className="block">
          <span className="text-sm text-zinc-300">Nombre</span>
          <input
            type="text"
            name="nombre"
            value={datos.nombre}
            onChange={manejarCambio}
            placeholder="Ana"
            className={CAMPO_TERMINAL}
          />
        </label>
        <label className="block">
          <span className="text-sm text-zinc-300">Apellido</span>
          <input
            type="text"
            name="apellido"
            value={datos.apellido}
            onChange={manejarCambio}
            placeholder="García"
            className={CAMPO_TERMINAL}
          />
        </label>
      </div>

      <label className="block">
        <span className="text-sm text-zinc-300">Email</span>
        <input
          type="email"
          name="email"
          value={datos.email}
          onChange={manejarCambio}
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
            value={datos.password}
            onChange={manejarCambio}
            placeholder="Mínimo 6 caracteres"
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

      <button
        type="submit"
        disabled={enviando}
        className={`${BOTON_PRIMARIO} w-full disabled:opacity-50`}
      >
        {enviando ? 'Creando cuenta...' : 'Registrarme'}
      </button>

      <p className="font-mono text-[11px] font-bold uppercase tracking-wide text-center text-lime-400 bg-lime-400/10 border-2 border-lime-400 px-3 py-2">
        [ Bono de bienvenida: +02:00 hrs gratis al crear tu cuenta ]
      </p>

      <p className="text-sm text-zinc-400 text-center">
        ¿Ya tienes cuenta? <Link to="/login" className="text-lime-400 hover:underline">Inicia sesión</Link>
      </p>
    </form>
  );
}
