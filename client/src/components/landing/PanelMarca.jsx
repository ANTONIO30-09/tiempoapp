import React from 'react';
import logo from '../../assets/logo.png';

export default function PanelMarca() {
  return (
    <div className="hidden lg:flex lg:w-[40%] shrink-0 flex-col justify-between bg-blueprint border-r-2 border-violet-600 p-10 py-14">
      <p className="font-mono text-[11px] text-violet-400 tracking-widest">BANCO DE TIEMPO</p>

      <div className="flex flex-col items-center text-center gap-7 -mt-10">
        <img
          src={logo}
          alt="TiempoApp"
          className="logo-vivo h-44 w-44 object-contain drop-shadow-[10px_10px_0_rgba(0,0,0,0.45)]"
        />
        <p className="font-display text-3xl font-extrabold text-white tracking-tight">
          TIEMPO<span className="text-lime-400">APP</span>
        </p>
        <p className="font-display text-xl font-bold text-lime-400 leading-snug max-w-xs">
          Aquí la hora de un abogado vale lo mismo que la de un jardinero.
        </p>
      </div>

      <p className="font-mono text-[11px] text-zinc-500 tracking-widest">
        SIN DINERO · SIN COMISIONES · SIN INFLACIÓN
      </p>
    </div>
  );
}
