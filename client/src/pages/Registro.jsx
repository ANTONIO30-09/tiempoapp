import React from 'react';
import FormularioRegistro from '../components/FormularioRegistro';
import PanelMarca from '../components/landing/PanelMarca';

export default function Registro() {
  return (
    <div className="-mx-4 -my-6 flex flex-col lg:flex-row lg:min-h-[calc(100vh-4rem)]">
      <PanelMarca />
      <div className="flex-1 flex items-center justify-center px-4 py-14">
        <FormularioRegistro />
      </div>
    </div>
  );
}
