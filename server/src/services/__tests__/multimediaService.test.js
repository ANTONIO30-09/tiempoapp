const cloudinary = require('../../config/cloudinary');
const multimediaService = require('../multimediaService');

jest.mock('../../config/cloudinary', () => ({
  uploader: {
    upload_stream: jest.fn(),
    destroy: jest.fn(),
  },
}));

function streamFalso(callback) {
  return { end: jest.fn((buffer) => callback(null, buffer)) };
}

describe('multimediaService.subirImagen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('sube el buffer a la carpeta indicada y devuelve url y public_id', async () => {
    cloudinary.uploader.upload_stream.mockImplementation((opciones, callback) =>
      streamFalso(() =>
        callback(null, {
          secure_url: 'https://cloudinary.example/foto.jpg',
          public_id: 'tiempoapp/avatares/foto',
        })
      )
    );

    const buffer = Buffer.from('contenido-falso');
    const resultado = await multimediaService.subirImagen(buffer, 'tiempoapp/avatares');

    expect(cloudinary.uploader.upload_stream).toHaveBeenCalledWith(
      { folder: 'tiempoapp/avatares', resource_type: 'image' },
      expect.any(Function)
    );
    expect(resultado).toEqual({
      url: 'https://cloudinary.example/foto.jpg',
      public_id: 'tiempoapp/avatares/foto',
    });
  });

  it('rechaza la promesa si Cloudinary devuelve error', async () => {
    cloudinary.uploader.upload_stream.mockImplementation((opciones, callback) =>
      streamFalso(() => callback(new Error('fallo de subida'), null))
    );

    await expect(
      multimediaService.subirImagen(Buffer.from('x'), 'tiempoapp/avatares')
    ).rejects.toThrow('fallo de subida');
  });
});

describe('multimediaService.eliminarImagen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('llama a cloudinary.uploader.destroy con el public_id', async () => {
    cloudinary.uploader.destroy.mockResolvedValueOnce({ result: 'ok' });

    await multimediaService.eliminarImagen('tiempoapp/avatares/foto');

    expect(cloudinary.uploader.destroy).toHaveBeenCalledWith('tiempoapp/avatares/foto');
  });

  it('no llama a Cloudinary si no se pasa public_id', async () => {
    await multimediaService.eliminarImagen(null);

    expect(cloudinary.uploader.destroy).not.toHaveBeenCalled();
  });
});
