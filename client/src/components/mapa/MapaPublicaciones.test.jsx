import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import MapaPublicaciones from './MapaPublicaciones';

function pub(overrides = {}) {
  return {
    id: 'p1',
    titulo: 'Clase de cocina',
    modalidad: 'presencial',
    horas_estimadas: 2,
    latitud: -17.39,
    longitud: -66.15,
    autor: { nombre: 'Ana', apellido: 'Pérez' },
    ...overrides,
  };
}

describe('MapaPublicaciones', () => {
  it('renderiza el contenedor del mapa', () => {
    render(<MapaPublicaciones publicaciones={[]} />);
    expect(screen.getByTestId('mapa-publicaciones')).toBeInTheDocument();
  });

  it('coloca un marcador por cada publicación con ubicación', () => {
    const { container } = render(
      <MapaPublicaciones publicaciones={[pub({ id: 'p1' }), pub({ id: 'p2' })]} />
    );

    expect(container.querySelectorAll('.leaflet-marker-icon')).toHaveLength(2);
  });

  it('ignora las publicaciones sin latitud/longitud', () => {
    const { container } = render(
      <MapaPublicaciones
        publicaciones={[pub({ id: 'p1' }), pub({ id: 'p2', latitud: null, longitud: null })]}
      />
    );

    expect(container.querySelectorAll('.leaflet-marker-icon')).toHaveLength(1);
  });

  it('muestra un aviso si hay publicaciones pero ninguna tiene ubicación', () => {
    render(
      <MapaPublicaciones publicaciones={[pub({ id: 'p1', latitud: null, longitud: null })]} />
    );

    expect(
      screen.getByText(/ninguna de las publicaciones listadas tiene una ubicación/i)
    ).toBeInTheDocument();
  });

  it('no muestra el aviso si la lista está vacía', () => {
    render(<MapaPublicaciones publicaciones={[]} />);

    expect(
      screen.queryByText(/ninguna de las publicaciones listadas tiene una ubicación/i)
    ).not.toBeInTheDocument();
  });
});
