import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import TarjetaPublicacion from './TarjetaPublicacion';
import * as multimediaService from '../services/multimediaService';

vi.mock('../services/multimediaService', () => ({
  subirImagenPublicacion: vi.fn(),
  eliminarImagenPublicacion: vi.fn(),
}));

const AUTOR_ID = 'aaa-1111';
const OTRO_ID = 'zzz-9999';

function archivoFalso({ type = 'image/jpeg', size = 1024 } = {}) {
  return new File(['x'.repeat(size)], 'foto.jpg', { type });
}

function mockPublicacion(overrides = {}) {
  return {
    id: 'pub-1',
    autor_id: AUTOR_ID,
    titulo: 'Clase de cocina',
    descripcion: 'Clases para principiantes',
    horas_estimadas: 2,
    habilidades: ['cocina', 'repostería'],
    ciudad: 'Cochabamba',
    modalidad: 'presencial',
    activa: true,
    autor: { id: AUTOR_ID, nombre: 'Ana', apellido: 'Pérez', ciudad: 'Cochabamba' },
    ...overrides,
  };
}

describe('TarjetaPublicacion', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renderiza título, descripción, horas, ciudad y habilidades', () => {
    render(<TarjetaPublicacion publicacion={mockPublicacion()} usuarioActual={null} />);

    expect(screen.getByText('Clase de cocina')).toBeInTheDocument();
    expect(screen.getByText('Clases para principiantes')).toBeInTheDocument();
    expect(screen.getByText(/2 h estimadas/)).toBeInTheDocument();
    expect(screen.getAllByText('Cochabamba').length).toBeGreaterThan(0);
    expect(screen.getByText('cocina')).toBeInTheDocument();
    expect(screen.getByText('repostería')).toBeInTheDocument();
  });

  it('muestra el nombre del autor cuando viene en el include', () => {
    render(<TarjetaPublicacion publicacion={mockPublicacion()} usuarioActual={null} />);

    expect(screen.getByText(/Ana Pérez/)).toBeInTheDocument();
  });

  it('muestra la modalidad con etiqueta legible', () => {
    render(
      <TarjetaPublicacion
        publicacion={mockPublicacion({ modalidad: 'ambas' })}
        usuarioActual={null}
      />
    );

    expect(screen.getByText('Presencial o remota')).toBeInTheDocument();
  });

  it('muestra el badge Inactiva cuando activa=false', () => {
    render(
      <TarjetaPublicacion
        publicacion={mockPublicacion({ activa: false })}
        usuarioActual={null}
      />
    );

    expect(screen.getByText('Inactiva')).toBeInTheDocument();
  });

  it('NO muestra botones editar/eliminar si el usuario no es el autor', () => {
    render(
      <TarjetaPublicacion
        publicacion={mockPublicacion({ autor_id: AUTOR_ID })}
        usuarioActual={{ id: OTRO_ID }}
      />
    );

    expect(screen.queryByRole('button', { name: /editar/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /eliminar/i })).not.toBeInTheDocument();
  });

  it('NO muestra botones si no hay usuario autenticado', () => {
    render(<TarjetaPublicacion publicacion={mockPublicacion()} usuarioActual={null} />);

    expect(screen.queryByRole('button', { name: /editar/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /eliminar/i })).not.toBeInTheDocument();
  });

  it('SÍ muestra botones si el usuario es el autor', () => {
    render(
      <TarjetaPublicacion
        publicacion={mockPublicacion({ autor_id: AUTOR_ID })}
        usuarioActual={{ id: AUTOR_ID }}
      />
    );

    expect(screen.getByRole('button', { name: /editar/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /eliminar/i })).toBeInTheDocument();
  });

  it('compara autor_id y usuario.id como strings (UUID numérico/alfanumérico)', () => {
    render(
      <TarjetaPublicacion
        publicacion={mockPublicacion({ autor_id: '123' })}
        usuarioActual={{ id: 123 }}
      />
    );

    expect(screen.getByRole('button', { name: /editar/i })).toBeInTheDocument();
  });

  it('llama onEditar con la publicación al hacer click', async () => {
    const onEditar = vi.fn();
    const pub = mockPublicacion({ autor_id: AUTOR_ID });
    render(
      <TarjetaPublicacion
        publicacion={pub}
        usuarioActual={{ id: AUTOR_ID }}
        onEditar={onEditar}
      />
    );

    await userEvent.click(screen.getByRole('button', { name: /editar/i }));

    expect(onEditar).toHaveBeenCalledTimes(1);
    expect(onEditar).toHaveBeenCalledWith(pub);
  });

  it('llama onEliminar con la publicación al hacer click', async () => {
    const onEliminar = vi.fn();
    const pub = mockPublicacion({ autor_id: AUTOR_ID });
    render(
      <TarjetaPublicacion
        publicacion={pub}
        usuarioActual={{ id: AUTOR_ID }}
        onEliminar={onEliminar}
      />
    );

    await userEvent.click(screen.getByRole('button', { name: /eliminar/i }));

    expect(onEliminar).toHaveBeenCalledTimes(1);
    expect(onEliminar).toHaveBeenCalledWith(pub);
  });

  it('no rompe si onEditar/onEliminar no se pasan', async () => {
    render(
      <TarjetaPublicacion
        publicacion={mockPublicacion({ autor_id: AUTOR_ID })}
        usuarioActual={{ id: AUTOR_ID }}
      />
    );

    await userEvent.click(screen.getByRole('button', { name: /editar/i }));
    await userEvent.click(screen.getByRole('button', { name: /eliminar/i }));
    // Sin expectativa: el test pasa si no arroja
  });

  it('devuelve null si no hay publicación', () => {
    const { container } = render(<TarjetaPublicacion publicacion={null} usuarioActual={null} />);
    expect(container.firstChild).toBeNull();
  });

  it('muestra la imagen cuando imagen_url está presente, aunque el usuario no sea el autor', () => {
    render(
      <TarjetaPublicacion
        publicacion={mockPublicacion({ imagen_url: 'https://cloudinary.example/p.jpg' })}
        usuarioActual={{ id: OTRO_ID }}
      />
    );

    expect(screen.getByAltText('Clase de cocina')).toHaveAttribute(
      'src',
      'https://cloudinary.example/p.jpg'
    );
  });

  it('no muestra botones de foto ni input si el usuario no es el autor', () => {
    render(
      <TarjetaPublicacion
        publicacion={mockPublicacion({ autor_id: AUTOR_ID })}
        usuarioActual={{ id: OTRO_ID }}
      />
    );

    expect(screen.queryByRole('button', { name: /subir foto/i })).not.toBeInTheDocument();
  });

  it('el autor ve "Subir foto" si no hay imagen, y al elegir un archivo lo sube', async () => {
    const onImagenActualizada = vi.fn();
    const pub = mockPublicacion({ autor_id: AUTOR_ID });
    multimediaService.subirImagenPublicacion.mockResolvedValueOnce({
      ...pub,
      imagen_url: 'https://cloudinary.example/nueva.jpg',
    });

    render(
      <TarjetaPublicacion
        publicacion={pub}
        usuarioActual={{ id: AUTOR_ID }}
        onImagenActualizada={onImagenActualizada}
      />
    );

    expect(screen.getByRole('button', { name: /subir foto/i })).toBeInTheDocument();

    const input = screen.getByLabelText(/subir imagen de la publicación/i);
    await userEvent.upload(input, archivoFalso());

    await waitFor(() => {
      expect(multimediaService.subirImagenPublicacion).toHaveBeenCalledWith(
        pub.id,
        expect.any(File)
      );
    });
    expect(onImagenActualizada).toHaveBeenCalledWith(
      expect.objectContaining({ imagen_url: 'https://cloudinary.example/nueva.jpg' })
    );
  });

  it('el autor ve "Cambiar foto" y "Quitar foto" cuando ya hay imagen, y puede quitarla', async () => {
    const onImagenActualizada = vi.fn();
    const pub = mockPublicacion({
      autor_id: AUTOR_ID,
      imagen_url: 'https://cloudinary.example/vieja.jpg',
    });
    multimediaService.eliminarImagenPublicacion.mockResolvedValueOnce({
      ...pub,
      imagen_url: null,
    });

    render(
      <TarjetaPublicacion
        publicacion={pub}
        usuarioActual={{ id: AUTOR_ID }}
        onImagenActualizada={onImagenActualizada}
      />
    );

    expect(screen.getByRole('button', { name: /cambiar foto/i })).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: /quitar foto/i }));

    await waitFor(() => {
      expect(multimediaService.eliminarImagenPublicacion).toHaveBeenCalledWith(pub.id);
    });
    expect(onImagenActualizada).toHaveBeenCalledWith(expect.objectContaining({ imagen_url: null }));
  });

  it('muestra error si el archivo de imagen no es válido y no llama al service', async () => {
    const pub = mockPublicacion({ autor_id: AUTOR_ID });
    render(<TarjetaPublicacion publicacion={pub} usuarioActual={{ id: AUTOR_ID }} />);

    const input = screen.getByLabelText(/subir imagen de la publicación/i);
    // fireEvent (no userEvent.upload) porque el input restringe `accept` y
    // user-event filtraría un archivo con tipo no permitido antes de disparar el change.
    fireEvent.change(input, { target: { files: [archivoFalso({ type: 'application/pdf' })] } });

    expect(screen.getByRole('alert')).toHaveTextContent(/jpg, png o webp/i);
    expect(multimediaService.subirImagenPublicacion).not.toHaveBeenCalled();
  });

  it('muestra el mensaje del backend si la subida de imagen falla', async () => {
    const pub = mockPublicacion({ autor_id: AUTOR_ID });
    multimediaService.subirImagenPublicacion.mockRejectedValueOnce({
      response: { data: { mensaje: 'Error del servidor de prueba.' } },
    });

    render(<TarjetaPublicacion publicacion={pub} usuarioActual={{ id: AUTOR_ID }} />);

    const input = screen.getByLabelText(/subir imagen de la publicación/i);
    await userEvent.upload(input, archivoFalso());

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('Error del servidor de prueba.');
    });
  });
});
