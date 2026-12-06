const { Op } = require('sequelize');
const { Publicacion } = require('../../models');
const publicacionController = require('../publicacionController');
const multimediaService = require('../../services/multimediaService');

jest.mock('../../models', () => ({
  Usuario: {},
  Publicacion: {
    create: jest.fn(),
    findAll: jest.fn(),
    findByPk: jest.fn(),
  },
}));

jest.mock('sequelize', () => ({
  Op: {
    contains: Symbol('contains'),
    iLike: Symbol('iLike'),
  },
}));

jest.mock('../../services/multimediaService', () => ({
  subirImagen: jest.fn(),
  eliminarImagen: jest.fn(),
}));

function crearRes() {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
}

const AUTOR_ID = 'aaa-1111';
const OTRO_ID = 'zzz-9999';
const PUBLICACION_ID = 'pub-0001';

function mockPublicacion(overrides = {}) {
  return {
    id: overrides.id || PUBLICACION_ID,
    autor_id: overrides.autor_id || AUTOR_ID,
    titulo: overrides.titulo || 'Clase de cocina',
    descripcion: overrides.descripcion ?? null,
    horas_estimadas: overrides.horas_estimadas ?? 2,
    habilidades: overrides.habilidades || ['cocina'],
    ciudad: overrides.ciudad || 'Cochabamba',
    modalidad: overrides.modalidad || 'presencial',
    activa: overrides.activa ?? true,
    imagen_url: overrides.imagen_url ?? null,
    imagen_public_id: overrides.imagen_public_id ?? null,
    latitud: overrides.latitud ?? null,
    longitud: overrides.longitud ?? null,
    save: jest.fn().mockResolvedValue(true),
    destroy: jest.fn().mockResolvedValue(true),
  };
}

describe('publicacionController.crear', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('devuelve 401 si no hay usuario autenticado', async () => {
    const req = { usuario: null, body: { titulo: 'X', horas_estimadas: 1 } };
    const res = crearRes();

    await publicacionController.crear(req, res);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({ mensaje: expect.stringMatching(/no autenticado/i) })
    );
  });

  it('devuelve 400 si falta el título', async () => {
    const req = { usuario: { id: AUTOR_ID }, body: { horas_estimadas: 2 } };
    const res = crearRes();

    await publicacionController.crear(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({ mensaje: expect.stringMatching(/título es obligatorio/i) })
    );
  });

  it('devuelve 400 si el título es solo espacios', async () => {
    const req = { usuario: { id: AUTOR_ID }, body: { titulo: '   ', horas_estimadas: 2 } };
    const res = crearRes();

    await publicacionController.crear(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
  });

  it('devuelve 400 si horas_estimadas no es un número positivo', async () => {
    const casos = [0, -1, 'abc', null, undefined];
    for (const horas of casos) {
      jest.clearAllMocks();
      const req = {
        usuario: { id: AUTOR_ID },
        body: { titulo: 'Clase', horas_estimadas: horas },
      };
      const res = crearRes();
      await publicacionController.crear(req, res);
      expect(res.status).toHaveBeenCalledWith(400);
    }
  });

  it('devuelve 400 si la modalidad no es válida', async () => {
    const req = {
      usuario: { id: AUTOR_ID },
      body: { titulo: 'Clase', horas_estimadas: 2, modalidad: 'telepática' },
    };
    const res = crearRes();

    await publicacionController.crear(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({ mensaje: expect.stringMatching(/modalidad inválida/i) })
    );
  });

  it.each([
    [200, -66.15],
    [-17.39, 400],
    ['abc', -66.15],
    [-17.39, 'abc'],
  ])('devuelve 400 si la ubicación es inválida (lat=%p, lng=%p)', async (latitud, longitud) => {
    const req = {
      usuario: { id: AUTOR_ID },
      body: { titulo: 'Clase', horas_estimadas: 2, latitud, longitud },
    };
    const res = crearRes();

    await publicacionController.crear(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({ mensaje: expect.stringMatching(/ubicación/i) })
    );
    expect(Publicacion.create).not.toHaveBeenCalled();
  });

  it('crea la publicación con latitud/longitud cuando se envían', async () => {
    const creada = mockPublicacion({ latitud: -17.39, longitud: -66.15 });
    Publicacion.create.mockResolvedValueOnce(creada);

    const req = {
      usuario: { id: AUTOR_ID },
      body: { titulo: 'Clase', horas_estimadas: 2, latitud: -17.39, longitud: -66.15 },
    };
    const res = crearRes();

    await publicacionController.crear(req, res);

    expect(Publicacion.create).toHaveBeenCalledWith(
      expect.objectContaining({ latitud: -17.39, longitud: -66.15 })
    );
    expect(res.status).toHaveBeenCalledWith(201);
  });

  it('crea la publicación con valores por defecto', async () => {
    const creada = mockPublicacion({ titulo: 'Clase de cocina' });
    Publicacion.create.mockResolvedValueOnce(creada);

    const req = {
      usuario: { id: AUTOR_ID },
      body: { titulo: '  Clase de cocina  ', horas_estimadas: '3' },
    };
    const res = crearRes();

    await publicacionController.crear(req, res);

    expect(Publicacion.create).toHaveBeenCalledWith(
      expect.objectContaining({
        autor_id: AUTOR_ID,
        titulo: 'Clase de cocina',
        horas_estimadas: 3,
        habilidades: [],
        ciudad: 'Cochabamba',
        modalidad: 'presencial',
        descripcion: null,
      })
    );
    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith(creada);
  });

  it('crea la publicación con todos los campos explícitos', async () => {
    const creada = mockPublicacion({ modalidad: 'ambas', ciudad: 'La Paz' });
    Publicacion.create.mockResolvedValueOnce(creada);

    const req = {
      usuario: { id: AUTOR_ID },
      body: {
        titulo: 'Clase de guitarra',
        descripcion: 'Clases para principiantes',
        horas_estimadas: 1.5,
        habilidades: ['guitarra', 'música'],
        ciudad: 'La Paz',
        modalidad: 'ambas',
      },
    };
    const res = crearRes();

    await publicacionController.crear(req, res);

    expect(Publicacion.create).toHaveBeenCalledWith(
      expect.objectContaining({
        titulo: 'Clase de guitarra',
        descripcion: 'Clases para principiantes',
        horas_estimadas: 1.5,
        habilidades: ['guitarra', 'música'],
        ciudad: 'La Paz',
        modalidad: 'ambas',
      })
    );
    expect(res.status).toHaveBeenCalledWith(201);
  });

  it('devuelve 500 si Publicacion.create lanza', async () => {
    Publicacion.create.mockRejectedValueOnce(new Error('Fallo simulado de BD'));

    const req = {
      usuario: { id: AUTOR_ID },
      body: { titulo: 'Clase', horas_estimadas: 1 },
    };
    const res = crearRes();

    await publicacionController.crear(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({ mensaje: expect.stringMatching(/error al crear la publicación/i) })
    );
  });
});

describe('publicacionController.listar', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('lista solo publicaciones activas cuando no hay filtros', async () => {
    Publicacion.findAll.mockResolvedValueOnce([]);

    const req = { query: {} };
    const res = crearRes();

    await publicacionController.listar(req, res);

    expect(Publicacion.findAll).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { activa: true },
      })
    );
    expect(res.json).toHaveBeenCalledWith([]);
  });

  it('aplica filtro por habilidad con Op.contains', async () => {
    Publicacion.findAll.mockResolvedValueOnce([]);

    const req = { query: { habilidad: 'cocina' } };
    const res = crearRes();

    await publicacionController.listar(req, res);

    const args = Publicacion.findAll.mock.calls[0][0];
    expect(args.where).toEqual({
      activa: true,
      habilidades: { [Op.contains]: ['cocina'] },
    });
  });

  it('aplica filtro por ciudad con Op.iLike', async () => {
    Publicacion.findAll.mockResolvedValueOnce([]);

    const req = { query: { ciudad: 'Cochabamba' } };
    const res = crearRes();

    await publicacionController.listar(req, res);

    const args = Publicacion.findAll.mock.calls[0][0];
    expect(args.where).toEqual({
      activa: true,
      ciudad: { [Op.iLike]: 'Cochabamba' },
    });
  });

  it('aplica filtro por texto en título con comodines', async () => {
    Publicacion.findAll.mockResolvedValueOnce([]);

    const req = { query: { texto: 'guitarra' } };
    const res = crearRes();

    await publicacionController.listar(req, res);

    const args = Publicacion.findAll.mock.calls[0][0];
    expect(args.where).toEqual({
      activa: true,
      titulo: { [Op.iLike]: '%guitarra%' },
    });
  });

  it('combina los tres filtros cuando vienen juntos', async () => {
    Publicacion.findAll.mockResolvedValueOnce([]);

    const req = { query: { habilidad: 'cocina', ciudad: 'La Paz', texto: 'clase' } };
    const res = crearRes();

    await publicacionController.listar(req, res);

    const args = Publicacion.findAll.mock.calls[0][0];
    expect(args.where).toEqual({
      activa: true,
      habilidades: { [Op.contains]: ['cocina'] },
      ciudad: { [Op.iLike]: 'La Paz' },
      titulo: { [Op.iLike]: '%clase%' },
    });
  });

  it('devuelve 500 si Publicacion.findAll lanza', async () => {
    Publicacion.findAll.mockRejectedValueOnce(new Error('Fallo simulado de BD'));

    const req = { query: {} };
    const res = crearRes();

    await publicacionController.listar(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({ mensaje: expect.stringMatching(/error al listar publicaciones/i) })
    );
  });
});

describe('publicacionController.obtenerPorId', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('devuelve 404 si la publicación no existe', async () => {
    Publicacion.findByPk.mockResolvedValueOnce(null);

    const req = { params: { id: PUBLICACION_ID } };
    const res = crearRes();

    await publicacionController.obtenerPorId(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({ mensaje: expect.stringMatching(/no encontrada/i) })
    );
  });

  it('devuelve la publicación con el autor incluido', async () => {
    const pub = mockPublicacion();
    Publicacion.findByPk.mockResolvedValueOnce(pub);

    const req = { params: { id: PUBLICACION_ID } };
    const res = crearRes();

    await publicacionController.obtenerPorId(req, res);

    expect(Publicacion.findByPk).toHaveBeenCalledWith(
      PUBLICACION_ID,
      expect.objectContaining({
        include: expect.arrayContaining([
          expect.objectContaining({ as: 'autor' }),
        ]),
      })
    );
    expect(res.json).toHaveBeenCalledWith(pub);
  });

  it('devuelve 500 si findByPk lanza', async () => {
    Publicacion.findByPk.mockRejectedValueOnce(new Error('Fallo simulado de BD'));

    const req = { params: { id: PUBLICACION_ID } };
    const res = crearRes();

    await publicacionController.obtenerPorId(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
  });
});

describe('publicacionController.actualizar', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('devuelve 404 si la publicación no existe', async () => {
    Publicacion.findByPk.mockResolvedValueOnce(null);

    const req = {
      usuario: { id: AUTOR_ID },
      params: { id: PUBLICACION_ID },
      body: { titulo: 'Nuevo' },
    };
    const res = crearRes();

    await publicacionController.actualizar(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
  });

  it('devuelve 403 si el usuario no es el autor', async () => {
    Publicacion.findByPk.mockResolvedValueOnce(mockPublicacion({ autor_id: AUTOR_ID }));

    const req = {
      usuario: { id: OTRO_ID },
      params: { id: PUBLICACION_ID },
      body: { titulo: 'Nuevo' },
    };
    const res = crearRes();

    await publicacionController.actualizar(req, res);

    expect(res.status).toHaveBeenCalledWith(403);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({ mensaje: expect.stringMatching(/no tienes permiso/i) })
    );
  });

  it('devuelve 400 si el título queda vacío', async () => {
    Publicacion.findByPk.mockResolvedValueOnce(mockPublicacion({ autor_id: AUTOR_ID }));

    const req = {
      usuario: { id: AUTOR_ID },
      params: { id: PUBLICACION_ID },
      body: { titulo: '   ' },
    };
    const res = crearRes();

    await publicacionController.actualizar(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
  });

  it('devuelve 400 si horas_estimadas es inválido', async () => {
    const pub = mockPublicacion({ autor_id: AUTOR_ID });
    Publicacion.findByPk.mockResolvedValueOnce(pub);

    const req = {
      usuario: { id: AUTOR_ID },
      params: { id: PUBLICACION_ID },
      body: { horas_estimadas: -5 },
    };
    const res = crearRes();

    await publicacionController.actualizar(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(pub.save).not.toHaveBeenCalled();
  });

  it('devuelve 400 si la modalidad es inválida', async () => {
    const pub = mockPublicacion({ autor_id: AUTOR_ID });
    Publicacion.findByPk.mockResolvedValueOnce(pub);

    const req = {
      usuario: { id: AUTOR_ID },
      params: { id: PUBLICACION_ID },
      body: { modalidad: 'invisible' },
    };
    const res = crearRes();

    await publicacionController.actualizar(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(pub.save).not.toHaveBeenCalled();
  });

  it('devuelve 400 si la nueva ubicación es inválida', async () => {
    const pub = mockPublicacion({ autor_id: AUTOR_ID });
    Publicacion.findByPk.mockResolvedValueOnce(pub);

    const req = {
      usuario: { id: AUTOR_ID },
      params: { id: PUBLICACION_ID },
      body: { latitud: 200, longitud: -66.15 },
    };
    const res = crearRes();

    await publicacionController.actualizar(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(pub.save).not.toHaveBeenCalled();
  });

  it('actualiza la ubicación cuando se envía latitud y longitud', async () => {
    const pub = mockPublicacion({ autor_id: AUTOR_ID, latitud: null, longitud: null });
    Publicacion.findByPk.mockResolvedValueOnce(pub);

    const req = {
      usuario: { id: AUTOR_ID },
      params: { id: PUBLICACION_ID },
      body: { latitud: -17.39, longitud: -66.15 },
    };
    const res = crearRes();

    await publicacionController.actualizar(req, res);

    expect(pub.latitud).toBe(-17.39);
    expect(pub.longitud).toBe(-66.15);
    expect(pub.save).toHaveBeenCalled();
  });

  it('no toca la ubicación si no se envía en el body', async () => {
    const pub = mockPublicacion({ autor_id: AUTOR_ID, latitud: -17.39, longitud: -66.15 });
    Publicacion.findByPk.mockResolvedValueOnce(pub);

    const req = {
      usuario: { id: AUTOR_ID },
      params: { id: PUBLICACION_ID },
      body: { titulo: 'Solo cambio el título' },
    };
    const res = crearRes();

    await publicacionController.actualizar(req, res);

    expect(pub.latitud).toBe(-17.39);
    expect(pub.longitud).toBe(-66.15);
  });

  it('actualiza los campos enviados y guarda', async () => {
    const pub = mockPublicacion({ autor_id: AUTOR_ID, titulo: 'Viejo' });
    Publicacion.findByPk.mockResolvedValueOnce(pub);

    const req = {
      usuario: { id: AUTOR_ID },
      params: { id: PUBLICACION_ID },
      body: {
        titulo: '  Nuevo título  ',
        descripcion: 'Descripción nueva',
        horas_estimadas: '4',
        habilidades: ['piano'],
        ciudad: 'Santa Cruz',
        modalidad: 'remota',
      },
    };
    const res = crearRes();

    await publicacionController.actualizar(req, res);

    expect(pub.titulo).toBe('Nuevo título');
    expect(pub.descripcion).toBe('Descripción nueva');
    expect(pub.horas_estimadas).toBe(4);
    expect(pub.habilidades).toEqual(['piano']);
    expect(pub.ciudad).toBe('Santa Cruz');
    expect(pub.modalidad).toBe('remota');
    expect(pub.save).toHaveBeenCalled();
    expect(res.json).toHaveBeenCalledWith(pub);
  });

  it('permite desactivar la publicación con activa=false', async () => {
    const pub = mockPublicacion({ autor_id: AUTOR_ID, activa: true });
    Publicacion.findByPk.mockResolvedValueOnce(pub);

    const req = {
      usuario: { id: AUTOR_ID },
      params: { id: PUBLICACION_ID },
      body: { activa: false },
    };
    const res = crearRes();

    await publicacionController.actualizar(req, res);

    expect(pub.activa).toBe(false);
    expect(pub.save).toHaveBeenCalled();
  });

  it('devuelve 500 si save lanza', async () => {
    const pub = mockPublicacion({ autor_id: AUTOR_ID });
    pub.save.mockRejectedValueOnce(new Error('Fallo simulado de BD'));
    Publicacion.findByPk.mockResolvedValueOnce(pub);

    const req = {
      usuario: { id: AUTOR_ID },
      params: { id: PUBLICACION_ID },
      body: { titulo: 'Nuevo' },
    };
    const res = crearRes();

    await publicacionController.actualizar(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
  });
});

describe('publicacionController.eliminar', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('devuelve 404 si la publicación no existe', async () => {
    Publicacion.findByPk.mockResolvedValueOnce(null);

    const req = { usuario: { id: AUTOR_ID }, params: { id: PUBLICACION_ID } };
    const res = crearRes();

    await publicacionController.eliminar(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
  });

  it('devuelve 403 si el usuario no es el autor', async () => {
    Publicacion.findByPk.mockResolvedValueOnce(mockPublicacion({ autor_id: AUTOR_ID }));

    const req = { usuario: { id: OTRO_ID }, params: { id: PUBLICACION_ID } };
    const res = crearRes();

    await publicacionController.eliminar(req, res);

    expect(res.status).toHaveBeenCalledWith(403);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({ mensaje: expect.stringMatching(/no tienes permiso/i) })
    );
  });

  it('elimina la publicación del autor (borrado real con destroy)', async () => {
    const pub = mockPublicacion({ autor_id: AUTOR_ID });
    Publicacion.findByPk.mockResolvedValueOnce(pub);

    const req = { usuario: { id: AUTOR_ID }, params: { id: PUBLICACION_ID } };
    const res = crearRes();

    await publicacionController.eliminar(req, res);

    expect(pub.destroy).toHaveBeenCalled();
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({ mensaje: expect.stringMatching(/eliminada correctamente/i) })
    );
  });

  it('devuelve 500 si destroy lanza', async () => {
    const pub = mockPublicacion({ autor_id: AUTOR_ID });
    pub.destroy.mockRejectedValueOnce(new Error('Fallo simulado de BD'));
    Publicacion.findByPk.mockResolvedValueOnce(pub);

    const req = { usuario: { id: AUTOR_ID }, params: { id: PUBLICACION_ID } };
    const res = crearRes();

    await publicacionController.eliminar(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
  });
});

describe('publicacionController.subirImagen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('devuelve 400 si no se envía archivo', async () => {
    const req = { usuario: { id: AUTOR_ID }, params: { id: PUBLICACION_ID }, file: undefined };
    const res = crearRes();

    await publicacionController.subirImagen(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(Publicacion.findByPk).not.toHaveBeenCalled();
  });

  it('devuelve 404 si la publicación no existe', async () => {
    Publicacion.findByPk.mockResolvedValueOnce(null);
    const req = {
      usuario: { id: AUTOR_ID },
      params: { id: PUBLICACION_ID },
      file: { buffer: Buffer.from('img') },
    };
    const res = crearRes();

    await publicacionController.subirImagen(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
  });

  it('devuelve 403 si el usuario no es el autor', async () => {
    const pub = mockPublicacion({ autor_id: AUTOR_ID });
    Publicacion.findByPk.mockResolvedValueOnce(pub);
    const req = {
      usuario: { id: OTRO_ID },
      params: { id: PUBLICACION_ID },
      file: { buffer: Buffer.from('img') },
    };
    const res = crearRes();

    await publicacionController.subirImagen(req, res);

    expect(res.status).toHaveBeenCalledWith(403);
    expect(multimediaService.subirImagen).not.toHaveBeenCalled();
  });

  it('sube la imagen, guarda url/public_id y borra la imagen anterior', async () => {
    const pub = mockPublicacion({
      autor_id: AUTOR_ID,
      imagen_url: 'https://old.example/antigua.jpg',
      imagen_public_id: 'tiempoapp/publicaciones/vieja',
    });
    Publicacion.findByPk.mockResolvedValueOnce(pub);
    multimediaService.subirImagen.mockResolvedValueOnce({
      url: 'https://cloudinary.example/nueva.jpg',
      public_id: 'tiempoapp/publicaciones/nueva',
    });

    const req = {
      usuario: { id: AUTOR_ID },
      params: { id: PUBLICACION_ID },
      file: { buffer: Buffer.from('img') },
    };
    const res = crearRes();

    await publicacionController.subirImagen(req, res);

    expect(multimediaService.subirImagen).toHaveBeenCalledWith(
      req.file.buffer,
      'tiempoapp/publicaciones'
    );
    expect(pub.imagen_url).toBe('https://cloudinary.example/nueva.jpg');
    expect(pub.imagen_public_id).toBe('tiempoapp/publicaciones/nueva');
    expect(pub.save).toHaveBeenCalled();
    expect(multimediaService.eliminarImagen).toHaveBeenCalledWith(
      'tiempoapp/publicaciones/vieja'
    );
    expect(res.json).toHaveBeenCalledWith(pub);
  });

  it('devuelve 500 si Cloudinary falla', async () => {
    const pub = mockPublicacion({ autor_id: AUTOR_ID });
    Publicacion.findByPk.mockResolvedValueOnce(pub);
    multimediaService.subirImagen.mockRejectedValueOnce(new Error('cloudinary caído'));

    const req = {
      usuario: { id: AUTOR_ID },
      params: { id: PUBLICACION_ID },
      file: { buffer: Buffer.from('img') },
    };
    const res = crearRes();

    await publicacionController.subirImagen(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
  });
});

describe('publicacionController.eliminarImagen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('devuelve 404 si la publicación no existe', async () => {
    Publicacion.findByPk.mockResolvedValueOnce(null);
    const req = { usuario: { id: AUTOR_ID }, params: { id: PUBLICACION_ID } };
    const res = crearRes();

    await publicacionController.eliminarImagen(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
  });

  it('devuelve 403 si el usuario no es el autor', async () => {
    const pub = mockPublicacion({ autor_id: AUTOR_ID });
    Publicacion.findByPk.mockResolvedValueOnce(pub);
    const req = { usuario: { id: OTRO_ID }, params: { id: PUBLICACION_ID } };
    const res = crearRes();

    await publicacionController.eliminarImagen(req, res);

    expect(res.status).toHaveBeenCalledWith(403);
    expect(multimediaService.eliminarImagen).not.toHaveBeenCalled();
  });

  it('borra la imagen en Cloudinary y limpia los campos', async () => {
    const pub = mockPublicacion({
      autor_id: AUTOR_ID,
      imagen_url: 'https://cloudinary.example/vieja.jpg',
      imagen_public_id: 'tiempoapp/publicaciones/vieja',
    });
    Publicacion.findByPk.mockResolvedValueOnce(pub);

    const req = { usuario: { id: AUTOR_ID }, params: { id: PUBLICACION_ID } };
    const res = crearRes();

    await publicacionController.eliminarImagen(req, res);

    expect(multimediaService.eliminarImagen).toHaveBeenCalledWith(
      'tiempoapp/publicaciones/vieja'
    );
    expect(pub.imagen_url).toBeNull();
    expect(pub.imagen_public_id).toBeNull();
    expect(pub.save).toHaveBeenCalled();
  });

  it('no llama a Cloudinary si no había imagen', async () => {
    const pub = mockPublicacion({ autor_id: AUTOR_ID });
    Publicacion.findByPk.mockResolvedValueOnce(pub);

    const req = { usuario: { id: AUTOR_ID }, params: { id: PUBLICACION_ID } };
    const res = crearRes();

    await publicacionController.eliminarImagen(req, res);

    expect(multimediaService.eliminarImagen).not.toHaveBeenCalled();
  });
});
