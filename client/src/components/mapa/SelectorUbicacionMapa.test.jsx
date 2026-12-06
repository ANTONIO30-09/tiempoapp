import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import SelectorUbicacionMapa from './SelectorUbicacionMapa';

describe('SelectorUbicacionMapa', () => {
  it('renderiza el mapa y el mensaje de ayuda cuando no hay ubicación', () => {
    render(<SelectorUbicacionMapa latitud={null} longitud={null} onCambiar={vi.fn()} />);

    expect(screen.getByTestId('mapa-selector-ubicacion')).toBeInTheDocument();
    expect(screen.getByText(/haz click en el mapa/i)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /quitar ubicación/i })).not.toBeInTheDocument();
  });

  it('muestra las coordenadas y el botón "Quitar ubicación" cuando hay posición', () => {
    render(<SelectorUbicacionMapa latitud={-17.39} longitud={-66.15} onCambiar={vi.fn()} />);

    expect(screen.getByText(/ubicación seleccionada: -17\.39000, -66\.15000/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /quitar ubicación/i })).toBeInTheDocument();
  });

  it('llama a onCambiar(null, null) al hacer click en "Quitar ubicación"', async () => {
    const onCambiar = vi.fn();
    render(<SelectorUbicacionMapa latitud={-17.39} longitud={-66.15} onCambiar={onCambiar} />);

    await userEvent.click(screen.getByRole('button', { name: /quitar ubicación/i }));

    expect(onCambiar).toHaveBeenCalledWith(null, null);
  });
});
