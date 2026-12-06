const { Calificacion, Transaccion, Usuario } = require('../../models');
const calificacionController = require('../calificacionController');

jest.mock('../../models', () => ({
  Usuario: {
    findByPk: jest.fn(),
  },
  Transaccion: {
    findByPk: jest.fn(),
  },
  Calificacion: {
    create: jest.fn(),
    findOne: jest.fn(),
    findAll: jest.fn(),
    findByPk: jest.fn(),
  },
}));

jest.mock('sequelize', () => ({
  fn: jest.fn((...args) => ({ fn: args })),
  col: jest.fn((nombre) => ({ col: nombre })),
}));

function crearRes() {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
}

const AUTOR_ID = 'aaaaaaaa-1111-4111-8111-aaaaaaaaaaaa';
const RECEPTOR_ID = 'bbbbbbbb-2222-4222-8222-bbbbbbbbbbbb';
const OTRO_ID = 'cccccccc-3333-4333-8333-cccccccccccc';
const TRANSACCION_ID = 'dddddddd-4444-4444-8444-dddddddddddd';
const CALIFICACION_ID = 'eeeeeeee-5555-4555-8555-eeeeeeeeeeee';

function mockTransaccion(overrides = {}) {
  return {
    id: overrides.id || TRANSACCION_ID,
    emisor_id: overrides.emisor_id || AUTOR_ID,
    receptor_id: overrides.receptor_id || RECEPTOR_ID,
  };
}

function mockCalificacion(overrides = {}) {
  return {
    id: overrides.id || CALIFICACION_ID,
    transaccion_id: overrides.transaccion_id || TRANSACCION_ID,
    autor_id: overrides.autor_id || AUTOR_ID,
    receptor_id: overrides.receptor_id || RECEPTOR_ID,
    puntaje: overrides.puntaje ?? 5,
    comentario: overrides.comentario ?? null,
    update: jest.fn().mockResolvedValue(true),
    destroy: jest.fn().mockResolvedValue(true),
  };
}

let errorSpy;

beforeAll(() => {
  errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
});

afterAll(() => {
  errorSpy.mockRestore();
});

describe('calificacionController.crear', () => {
  const bodyValido = { transaccion_id: TRANSACCION_ID, puntaje: 5, comentario: 'Excelente' };

  it('devuelve 401 si no hay usuario autenticado', async () => {
    const req = { usuario: null, body: bodyValido };
    const res = crearRes();

    await calificacionController.crear(req, res);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(Calificacion.create).not.toHaveBeenCalled();
  });

  it('devuelve 400 si falta la transacción', async () => {
    const req = { usuario: { id: AUTOR_ID }, body: { puntaje: 5 } };
    const res = crearRes();

    await calificacionController.crear(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(Transaccion.findByPk).not.toHaveBeenCalled();
  });

  it('devuelve 400 si el id de la transacción no es un UUID válido', async () => {
    const req = { usuario: { id: AUTOR_ID }, body: { transaccion_id: 'abc', puntaje: 5 } };
    const res = crearRes();

    await calificacionController.crear(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
  });

  it.each([0, 6, 3.5, 'abc', null, undefined])('devuelve 400 si el puntaje es inválido (%p)', async (puntaje) => {
    const req = { usuario: { id: AUTOR_ID }, body: { transaccion_id: TRANSACCION_ID, puntaje } };
    const res = crearRes();

    await calificacionController.crear(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(Transaccion.findByPk).not.toHaveBeenCalled();
  });

  it('devuelve 400 si el comentario supera 500 caracteres', async () => {
    const req = {
      usuario: { id: AUTOR_ID },
      body: { transaccion_id: TRANSACCION_ID, puntaje: 4, comentario: 'a'.repeat(501) },
    };
    const res = crearRes();

    await calificacionController.crear(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(Calificacion.create).not.toHaveBeenCalled();
  });

  it('devuelve 404 si la transacción no existe', async () => {
    Transaccion.findByPk.mockResolvedValue(null);
    const req = { usuario: { id: AUTOR_ID }, body: bodyValido };
    const res = crearRes();

    await calificacionController.crear(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(Calificacion.create).not.toHaveBeenCalled();
  });

  it('devuelve 403 si quien califica no es el emisor de la transacción', async () => {
    Transaccion.findByPk.mockResolvedValue(mockTransaccion());
    const req = { usuario: { id: OTRO_ID }, body: bodyValido };
    const res = crearRes();

    await calificacionController.crear(req, res);

    expect(res.status).toHaveBeenCalledWith(403);
    expect(Calificacion.create).not.toHaveBeenCalled();
  });

  it('devuelve 403 si el receptor intenta calificar su propia transacción recibida', async () => {
    Transaccion.findByPk.mockResolvedValue(mockTransaccion());
    const req = { usuario: { id: RECEPTOR_ID }, body: bodyValido };
    const res = crearRes();

    await calificacionController.crear(req, res);

    expect(res.status).toHaveBeenCalledWith(403);
  });

  it('devuelve 409 si la transacción ya fue calificada', async () => {
    Transaccion.findByPk.mockResolvedValue(mockTransaccion());
    Calificacion.findOne.mockResolvedValue(mockCalificacion());
    const req = { usuario: { id: AUTOR_ID }, body: bodyValido };
    const res = crearRes();

    await calificacionController.crear(req, res);

    expect(res.status).toHaveBeenCalledWith(409);
    expect(Calificacion.create).not.toHaveBeenCalled();
  });

  it('devuelve 409 si la base de datos rechaza un duplicado por carrera', async () => {
    Transaccion.findByPk.mockResolvedValue(mockTransaccion());
    Calificacion.findOne.mockResolvedValue(null);
    const error = new Error('duplicado');
    error.name = 'SequelizeUniqueConstraintError';
    Calificacion.create.mockRejectedValue(error);
    const req = { usuario: { id: AUTOR_ID }, body: bodyValido };
    const res = crearRes();

    await calificacionController.crear(req, res);

    expect(res.status).toHaveBeenCalledWith(409);
  });

  it('crea la calificación con el receptor tomado de la transacción y devuelve 201', async () => {
    Transaccion.findByPk.mockResolvedValue(mockTransaccion());
    Calificacion.findOne.mockResolvedValue(null);
    const creada = mockCalificacion({ comentario: 'Excelente' });
    Calificacion.create.mockResolvedValue(creada);
    const req = { usuario: { id: AUTOR_ID }, body: { ...bodyValido, receptor_id: OTRO_ID } };
    const res = crearRes();

    await calificacionController.crear(req, res);

    expect(Calificacion.create).toHaveBeenCalledWith({
      transaccion_id: TRANSACCION_ID,
      autor_id: AUTOR_ID,
      receptor_id: RECEPTOR_ID,
      puntaje: 5,
      comentario: 'Excelente',
    });
    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith(creada);
  });

  it('guarda comentario null si no se envía comentario', async () => {
    Transaccion.findByPk.mockResolvedValue(mockTransaccion());
    Calificacion.findOne.mockResolvedValue(null);
    Calificacion.create.mockResolvedValue(mockCalificacion());
    const req = { usuario: { id: AUTOR_ID }, body: { transaccion_id: TRANSACCION_ID, puntaje: 3 } };
    const res = crearRes();

    await calificacionController.crear(req, res);

    expect(Calificacion.create).toHaveBeenCalledWith(expect.objectContaining({ comentario: null, puntaje: 3 }));
    expect(res.status).toHaveBeenCalledWith(201);
  });

  it('devuelve 500 si ocurre un error inesperado', async () => {
    Transaccion.findByPk.mockRejectedValue(new Error('fallo de BD'));
    const req = { usuario: { id: AUTOR_ID }, body: bodyValido };
    const res = crearRes();

    await calificacionController.crear(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
  });
});

describe('calificacionController.listarPorUsuario', () => {
  it('devuelve 400 si el id no es un UUID válido', async () => {
    const req = { params: { id: 'no-es-uuid' } };
    const res = crearRes();

    await calificacionController.listarPorUsuario(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(Usuario.findByPk).not.toHaveBeenCalled();
  });

  it('devuelve 404 si el usuario no existe', async () => {
    Usuario.findByPk.mockResolvedValue(null);
    const req = { params: { id: RECEPTOR_ID } };
    const res = crearRes();

    await calificacionController.listarPorUsuario(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(Calificacion.findAll).not.toHaveBeenCalled();
  });

  it('devuelve la lista, el promedio redondeado y el total', async () => {
    Usuario.findByPk.mockResolvedValue({ id: RECEPTOR_ID });
    const lista = [mockCalificacion({ puntaje: 5 }), mockCalificacion({ puntaje: 4 }), mockCalificacion({ puntaje: 4 })];
    Calificacion.findAll.mockResolvedValue(lista);
    Calificacion.findOne.mockResolvedValue({ promedio: '4.333333', total: '3' });
    const req = { params: { id: RECEPTOR_ID } };
    const res = crearRes();

    await calificacionController.listarPorUsuario(req, res);

    expect(Calificacion.findAll).toHaveBeenCalledWith(
      expect.objectContaining({ where: { receptor_id: RECEPTOR_ID } })
    );
    expect(res.json).toHaveBeenCalledWith({ calificaciones: lista, promedio: 4.33, total: 3 });
  });

  it('devuelve promedio 0 y total 0 si el usuario no tiene calificaciones', async () => {
    Usuario.findByPk.mockResolvedValue({ id: RECEPTOR_ID });
    Calificacion.findAll.mockResolvedValue([]);
    Calificacion.findOne.mockResolvedValue({ promedio: null, total: '0' });
    const req = { params: { id: RECEPTOR_ID } };
    const res = crearRes();

    await calificacionController.listarPorUsuario(req, res);

    expect(res.json).toHaveBeenCalledWith({ calificaciones: [], promedio: 0, total: 0 });
  });

  it('devuelve 500 si ocurre un error inesperado', async () => {
    Usuario.findByPk.mockRejectedValue(new Error('fallo de BD'));
    const req = { params: { id: RECEPTOR_ID } };
    const res = crearRes();

    await calificacionController.listarPorUsuario(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
  });
});

describe('calificacionController.listarEmitidasPorUsuario', () => {
  it('devuelve 400 si el id no es un UUID válido', async () => {
    const req = { params: { id: 'no-es-uuid' } };
    const res = crearRes();

    await calificacionController.listarEmitidasPorUsuario(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(Usuario.findByPk).not.toHaveBeenCalled();
  });

  it('devuelve 404 si el usuario no existe', async () => {
    Usuario.findByPk.mockResolvedValue(null);
    const req = { params: { id: AUTOR_ID } };
    const res = crearRes();

    await calificacionController.listarEmitidasPorUsuario(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(Calificacion.findAll).not.toHaveBeenCalled();
  });

  it('devuelve la lista de calificaciones emitidas por el usuario', async () => {
    Usuario.findByPk.mockResolvedValue({ id: AUTOR_ID });
    const lista = [mockCalificacion(), mockCalificacion({ id: 'ffffffff-6666-4666-8666-ffffffffffff' })];
    Calificacion.findAll.mockResolvedValue(lista);
    const req = { params: { id: AUTOR_ID } };
    const res = crearRes();

    await calificacionController.listarEmitidasPorUsuario(req, res);

    expect(Calificacion.findAll).toHaveBeenCalledWith(
      expect.objectContaining({ where: { autor_id: AUTOR_ID } })
    );
    expect(res.json).toHaveBeenCalledWith(lista);
  });

  it('devuelve 500 si ocurre un error inesperado', async () => {
    Usuario.findByPk.mockRejectedValue(new Error('fallo de BD'));
    const req = { params: { id: AUTOR_ID } };
    const res = crearRes();

    await calificacionController.listarEmitidasPorUsuario(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
  });
});

describe('calificacionController.actualizar', () => {
  it('devuelve 401 si no hay usuario autenticado', async () => {
    const req = { usuario: null, params: { id: CALIFICACION_ID }, body: { puntaje: 4 } };
    const res = crearRes();

    await calificacionController.actualizar(req, res);

    expect(res.status).toHaveBeenCalledWith(401);
  });

  it('devuelve 400 si el id no es un UUID válido', async () => {
    const req = { usuario: { id: AUTOR_ID }, params: { id: 'xyz' }, body: { puntaje: 4 } };
    const res = crearRes();

    await calificacionController.actualizar(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
  });

  it('devuelve 400 si no se envía ni puntaje ni comentario', async () => {
    const req = { usuario: { id: AUTOR_ID }, params: { id: CALIFICACION_ID }, body: {} };
    const res = crearRes();

    await calificacionController.actualizar(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(Calificacion.findByPk).not.toHaveBeenCalled();
  });

  it('devuelve 400 si el puntaje es inválido', async () => {
    const req = { usuario: { id: AUTOR_ID }, params: { id: CALIFICACION_ID }, body: { puntaje: 9 } };
    const res = crearRes();

    await calificacionController.actualizar(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(Calificacion.findByPk).not.toHaveBeenCalled();
  });

  it('devuelve 400 si el comentario supera 500 caracteres', async () => {
    const req = {
      usuario: { id: AUTOR_ID },
      params: { id: CALIFICACION_ID },
      body: { comentario: 'a'.repeat(501) },
    };
    const res = crearRes();

    await calificacionController.actualizar(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
  });

  it('devuelve 404 si la calificación no existe', async () => {
    Calificacion.findByPk.mockResolvedValue(null);
    const req = { usuario: { id: AUTOR_ID }, params: { id: CALIFICACION_ID }, body: { puntaje: 4 } };
    const res = crearRes();

    await calificacionController.actualizar(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
  });

  it('devuelve 403 si el usuario no es el autor de la calificación', async () => {
    const calificacion = mockCalificacion();
    Calificacion.findByPk.mockResolvedValue(calificacion);
    const req = { usuario: { id: OTRO_ID }, params: { id: CALIFICACION_ID }, body: { puntaje: 1 } };
    const res = crearRes();

    await calificacionController.actualizar(req, res);

    expect(res.status).toHaveBeenCalledWith(403);
    expect(calificacion.update).not.toHaveBeenCalled();
  });

  it('actualiza solo los campos enviados y devuelve la calificación', async () => {
    const calificacion = mockCalificacion({ puntaje: 5, comentario: 'Bien' });
    Calificacion.findByPk.mockResolvedValue(calificacion);
    const req = { usuario: { id: AUTOR_ID }, params: { id: CALIFICACION_ID }, body: { puntaje: 3 } };
    const res = crearRes();

    await calificacionController.actualizar(req, res);

    expect(calificacion.update).toHaveBeenCalledWith({ puntaje: 3 });
    expect(res.json).toHaveBeenCalledWith(calificacion);
  });

  it('permite borrar el comentario enviando una cadena vacía', async () => {
    const calificacion = mockCalificacion({ comentario: 'Bien' });
    Calificacion.findByPk.mockResolvedValue(calificacion);
    const req = { usuario: { id: AUTOR_ID }, params: { id: CALIFICACION_ID }, body: { comentario: '' } };
    const res = crearRes();

    await calificacionController.actualizar(req, res);

    expect(calificacion.update).toHaveBeenCalledWith({ comentario: null });
  });

  it('devuelve 500 si ocurre un error inesperado', async () => {
    Calificacion.findByPk.mockRejectedValue(new Error('fallo de BD'));
    const req = { usuario: { id: AUTOR_ID }, params: { id: CALIFICACION_ID }, body: { puntaje: 4 } };
    const res = crearRes();

    await calificacionController.actualizar(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
  });
});

describe('calificacionController.eliminar', () => {
  it('devuelve 401 si no hay usuario autenticado', async () => {
    const req = { usuario: null, params: { id: CALIFICACION_ID } };
    const res = crearRes();

    await calificacionController.eliminar(req, res);

    expect(res.status).toHaveBeenCalledWith(401);
  });

  it('devuelve 400 si el id no es un UUID válido', async () => {
    const req = { usuario: { id: AUTOR_ID }, params: { id: 'xyz' } };
    const res = crearRes();

    await calificacionController.eliminar(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
  });

  it('devuelve 404 si la calificación no existe', async () => {
    Calificacion.findByPk.mockResolvedValue(null);
    const req = { usuario: { id: AUTOR_ID }, params: { id: CALIFICACION_ID } };
    const res = crearRes();

    await calificacionController.eliminar(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
  });

  it('devuelve 403 si el usuario no es el autor de la calificación', async () => {
    const calificacion = mockCalificacion();
    Calificacion.findByPk.mockResolvedValue(calificacion);
    const req = { usuario: { id: OTRO_ID }, params: { id: CALIFICACION_ID } };
    const res = crearRes();

    await calificacionController.eliminar(req, res);

    expect(res.status).toHaveBeenCalledWith(403);
    expect(calificacion.destroy).not.toHaveBeenCalled();
  });

  it('elimina la calificación si el usuario es el autor', async () => {
    const calificacion = mockCalificacion();
    Calificacion.findByPk.mockResolvedValue(calificacion);
    const req = { usuario: { id: AUTOR_ID }, params: { id: CALIFICACION_ID } };
    const res = crearRes();

    await calificacionController.eliminar(req, res);

    expect(calificacion.destroy).toHaveBeenCalledTimes(1);
    expect(res.json).toHaveBeenCalledWith({ mensaje: 'Calificación eliminada correctamente.' });
  });

  it('devuelve 500 si ocurre un error inesperado', async () => {
    Calificacion.findByPk.mockRejectedValue(new Error('fallo de BD'));
    const req = { usuario: { id: AUTOR_ID }, params: { id: CALIFICACION_ID } };
    const res = crearRes();

    await calificacionController.eliminar(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
  });
});
