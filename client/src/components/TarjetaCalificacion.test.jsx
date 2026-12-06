import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import TarjetaCalificacion from './TarjetaCalificacion';

function mockCalificacion(overrides = {}) {
  return {
    id: 'c1',
    puntaje: 4,
    comentario: 'Muy buena experiencia',
    created_at: '2026-01-15T10:00:00.000Z',
    ...overrides,
  };
}

describe('TarjetaCalificacion', () => {
  it('renderiza el puntaje, el comentario y la persona con su etiqueta', () => {
    render(
      <TarjetaCalificacion
        calificacion={mockCalificacion()}
        persona={{ nombre: 'Ana', apellido: 'Pérez' }}
        etiquetaPersona="De"
      />
    );

    expect(screen.getByText('Muy buena experiencia')).toBeInTheDocument();
    expect(screen.getByText(/De Ana Pérez/)).toBeInTheDocument();
    expect(screen.getByRole('img', { name: /puntaje: 4 de 5/i })).toBeInTheDocument();
  });

  it('no muestra botones si no se pasan onEditar/onEliminar', () => {
    render(<TarjetaCalificacion calificacion={mockCalificacion()} />);

    expect(screen.queryByRole('button', { name: /editar/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /eliminar/i })).not.toBeInTheDocument();
  });

  it('muestra y llama onEditar/onEliminar cuando se proveen', async () => {
    const onEditar = vi.fn();
    const onEliminar = vi.fn();
    const calificacion = mockCalificacion();
    render(
      <TarjetaCalificacion calificacion={calificacion} onEditar={onEditar} onEliminar={onEliminar} />
    );

    await userEvent.click(screen.getByRole('button', { name: /editar/i }));
    await userEvent.click(screen.getByRole('button', { name: /eliminar/i }));

    expect(onEditar).toHaveBeenCalledWith(calificacion);
    expect(onEliminar).toHaveBeenCalledWith(calificacion);
  });

  it('devuelve null si no hay calificación', () => {
    const { container } = render(<TarjetaCalificacion calificacion={null} />);
    expect(container.firstChild).toBeNull();
  });

  it('no rompe si no hay comentario ni persona', () => {
    render(<TarjetaCalificacion calificacion={mockCalificacion({ comentario: null })} />);
    expect(screen.queryByText('Muy buena experiencia')).not.toBeInTheDocument();
  });
});
