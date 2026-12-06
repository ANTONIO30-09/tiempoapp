const bcrypt = require('bcryptjs');
const { Usuario } = require('../../models');
const usuarioController = require('../usuarioController');
const multimediaService = require('../../services/multimediaService');

jest.mock('../../models', () => ({
  Usuario: { findByPk: jest.fn() },
}));

jest.mock('bcryptjs', () => ({
  genSalt: jest.fn(),
  hash: jest.fn(),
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

describe('usuarioController.actualizar', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('devuelve 403 si el id del token no coincide con el id de la URL', async () => {
    const req = {
      params: { id: 'uuid-victima' },
      usuario: { id: 'uuid-atacante' },
      body: { nombre: 'Intruso' },
    };
    const res = crearRes();

    await usuarioController.actualizar(req, res);

    expect(res.status).toHaveBeenCalledWith(403);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({ mensaje: expect.stringMatching(/no autorizado/i) })
    );
    expect(Usuario.findByPk).not.toHaveBeenCalled();
  });

  it('actualiza el usuario si el id del token coincide con el de la URL', async () => {
    const usuarioFalso = {
      id: 'uuid-a',
      nombre: 'Viejo',
      apellido: 'Perez',
      email: 'viejo@test.com',
      habilidades: [],
      descripcion: '',
      avatar_url: null,
      password_hash: 'hash-viejo',
      save: jest.fn().mockResolvedValue(true),
      toJSON() {
        return { ...this };
      },
    };
    Usuario.findByPk.mockResolvedValueOnce(usuarioFalso);

    const req = {
      params: { id: 'uuid-a' },
      usuario: { id: 'uuid-a' },
      body: { nombre: 'Nuevo', descripcion: 'Actualizado' },
    };
    const res = crearRes();

    await usuarioController.actualizar(req, res);

    expect(usuarioFalso.nombre).toBe('Nuevo');
    expect(usuarioFalso.descripcion).toBe('Actualizado');
    expect(usuarioFalso.save).toHaveBeenCalled();
    const respuesta = res.json.mock.calls[0][0];
    expect(respuesta).not.toHaveProperty('password_hash');
  });

  it('devuelve 404 si el usuario no existe', async () => {
    Usuario.findByPk.mockResolvedValueOnce(null);

    const req = {
      params: { id: 'uuid-a' },
      usuario: { id: 'uuid-a' },
      body: {},
    };
    const res = crearRes();

    await usuarioController.actualizar(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
  });

  it('hashea la nueva contraseña cuando se envía password', async () => {
    const usuarioFalso = {
      id: 'uuid-a',
      nombre: 'Ana',
      apellido: 'Perez',
      email: 'ana@test.com',
      habilidades: [],
      descripcion: '',
      avatar_url: null,
      password_hash: 'hash-viejo',
      save: jest.fn().mockResolvedValue(true),
      toJSON() {
        return { ...this };
      },
    };
    Usuario.findByPk.mockResolvedValueOnce(usuarioFalso);
    bcrypt.genSalt.mockResolvedValueOnce('salt');
    bcrypt.hash.mockResolvedValueOnce('hash-nuevo');

    const req = {
      params: { id: 'uuid-a' },
      usuario: { id: 'uuid-a' },
      body: { password: 'nuevaClave' },
    };
    const res = crearRes();

    await usuarioController.actualizar(req, res);

    expect(bcrypt.hash).toHaveBeenCalledWith('nuevaClave', 'salt');
    expect(usuarioFalso.password_hash).toBe('hash-nuevo');
  });
});

describe('usuarioController.subirAvatar', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('devuelve 403 si el id del token no coincide con el de la URL', async () => {
    const req = {
      params: { id: 'uuid-victima' },
      usuario: { id: 'uuid-atacante' },
      file: { buffer: Buffer.from('img') },
    };
    const res = crearRes();

    await usuarioController.subirAvatar(req, res);

    expect(res.status).toHaveBeenCalledWith(403);
    expect(multimediaService.subirImagen).not.toHaveBeenCalled();
  });

  it('devuelve 400 si no se envía archivo', async () => {
    const req = { params: { id: 'uuid-a' }, usuario: { id: 'uuid-a' }, file: undefined };
    const res = crearRes();

    await usuarioController.subirAvatar(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(Usuario.findByPk).not.toHaveBeenCalled();
  });

  it('devuelve 404 si el usuario no existe', async () => {
    Usuario.findByPk.mockResolvedValueOnce(null);
    const req = {
      params: { id: 'uuid-a' },
      usuario: { id: 'uuid-a' },
      file: { buffer: Buffer.from('img') },
    };
    const res = crearRes();

    await usuarioController.subirAvatar(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
  });

  it('sube la imagen, actualiza avatar_url/avatar_public_id y borra el avatar anterior', async () => {
    const usuarioFalso = {
      id: 'uuid-a',
      avatar_url: 'https://old.example/antiguo.jpg',
      avatar_public_id: 'tiempoapp/avatares/viejo',
      password_hash: 'hash',
      save: jest.fn().mockResolvedValue(true),
      toJSON() {
        return { ...this };
      },
    };
    Usuario.findByPk.mockResolvedValueOnce(usuarioFalso);
    multimediaService.subirImagen.mockResolvedValueOnce({
      url: 'https://cloudinary.example/nuevo.jpg',
      public_id: 'tiempoapp/avatares/nuevo',
    });

    const req = {
      params: { id: 'uuid-a' },
      usuario: { id: 'uuid-a' },
      file: { buffer: Buffer.from('img') },
    };
    const res = crearRes();

    await usuarioController.subirAvatar(req, res);

    expect(multimediaService.subirImagen).toHaveBeenCalledWith(
      req.file.buffer,
      'tiempoapp/avatares'
    );
    expect(usuarioFalso.avatar_url).toBe('https://cloudinary.example/nuevo.jpg');
    expect(usuarioFalso.avatar_public_id).toBe('tiempoapp/avatares/nuevo');
    expect(usuarioFalso.save).toHaveBeenCalled();
    expect(multimediaService.eliminarImagen).toHaveBeenCalledWith('tiempoapp/avatares/viejo');
    const respuesta = res.json.mock.calls[0][0];
    expect(respuesta).not.toHaveProperty('password_hash');
  });

  it('no intenta borrar nada en Cloudinary si no había avatar previo', async () => {
    const usuarioFalso = {
      id: 'uuid-a',
      avatar_url: null,
      avatar_public_id: null,
      password_hash: 'hash',
      save: jest.fn().mockResolvedValue(true),
      toJSON() {
        return { ...this };
      },
    };
    Usuario.findByPk.mockResolvedValueOnce(usuarioFalso);
    multimediaService.subirImagen.mockResolvedValueOnce({
      url: 'https://cloudinary.example/nuevo.jpg',
      public_id: 'tiempoapp/avatares/nuevo',
    });

    const req = {
      params: { id: 'uuid-a' },
      usuario: { id: 'uuid-a' },
      file: { buffer: Buffer.from('img') },
    };
    const res = crearRes();

    await usuarioController.subirAvatar(req, res);

    expect(multimediaService.eliminarImagen).not.toHaveBeenCalled();
  });

  it('devuelve 500 si Cloudinary falla', async () => {
    Usuario.findByPk.mockResolvedValueOnce({ id: 'uuid-a', avatar_public_id: null });
    multimediaService.subirImagen.mockRejectedValueOnce(new Error('cloudinary caído'));

    const req = {
      params: { id: 'uuid-a' },
      usuario: { id: 'uuid-a' },
      file: { buffer: Buffer.from('img') },
    };
    const res = crearRes();

    await usuarioController.subirAvatar(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
  });
});

describe('usuarioController.eliminarAvatar', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('devuelve 403 si el id del token no coincide con el de la URL', async () => {
    const req = { params: { id: 'uuid-victima' }, usuario: { id: 'uuid-atacante' } };
    const res = crearRes();

    await usuarioController.eliminarAvatar(req, res);

    expect(res.status).toHaveBeenCalledWith(403);
  });

  it('devuelve 404 si el usuario no existe', async () => {
    Usuario.findByPk.mockResolvedValueOnce(null);
    const req = { params: { id: 'uuid-a' }, usuario: { id: 'uuid-a' } };
    const res = crearRes();

    await usuarioController.eliminarAvatar(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
  });

  it('borra el avatar en Cloudinary y limpia los campos', async () => {
    const usuarioFalso = {
      id: 'uuid-a',
      avatar_url: 'https://cloudinary.example/viejo.jpg',
      avatar_public_id: 'tiempoapp/avatares/viejo',
      password_hash: 'hash',
      save: jest.fn().mockResolvedValue(true),
      toJSON() {
        return { ...this };
      },
    };
    Usuario.findByPk.mockResolvedValueOnce(usuarioFalso);

    const req = { params: { id: 'uuid-a' }, usuario: { id: 'uuid-a' } };
    const res = crearRes();

    await usuarioController.eliminarAvatar(req, res);

    expect(multimediaService.eliminarImagen).toHaveBeenCalledWith('tiempoapp/avatares/viejo');
    expect(usuarioFalso.avatar_url).toBeNull();
    expect(usuarioFalso.avatar_public_id).toBeNull();
    expect(usuarioFalso.save).toHaveBeenCalled();
  });

  it('no llama a Cloudinary si no había avatar', async () => {
    const usuarioFalso = {
      id: 'uuid-a',
      avatar_url: null,
      avatar_public_id: null,
      save: jest.fn().mockResolvedValue(true),
      toJSON() {
        return { ...this };
      },
    };
    Usuario.findByPk.mockResolvedValueOnce(usuarioFalso);

    const req = { params: { id: 'uuid-a' }, usuario: { id: 'uuid-a' } };
    const res = crearRes();

    await usuarioController.eliminarAvatar(req, res);

    expect(multimediaService.eliminarImagen).not.toHaveBeenCalled();
  });
});

describe('usuarioController.eliminar', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('devuelve 403 si el id del token no coincide con el id de la URL', async () => {
    const req = { params: { id: 'uuid-victima' }, usuario: { id: 'uuid-atacante' } };
    const res = crearRes();

    await usuarioController.eliminar(req, res);

    expect(res.status).toHaveBeenCalledWith(403);
    expect(Usuario.findByPk).not.toHaveBeenCalled();
  });

  it('elimina el usuario si el id coincide', async () => {
    const usuarioFalso = { id: 'uuid-a', destroy: jest.fn().mockResolvedValue(true) };
    Usuario.findByPk.mockResolvedValueOnce(usuarioFalso);

    const req = { params: { id: 'uuid-a' }, usuario: { id: 'uuid-a' } };
    const res = crearRes();

    await usuarioController.eliminar(req, res);

    expect(usuarioFalso.destroy).toHaveBeenCalled();
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({ mensaje: expect.stringMatching(/eliminado/i) })
    );
  });

  it('devuelve 404 si el usuario no existe', async () => {
    Usuario.findByPk.mockResolvedValueOnce(null);

    const req = { params: { id: 'uuid-a' }, usuario: { id: 'uuid-a' } };
    const res = crearRes();

    await usuarioController.eliminar(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
  });
});
