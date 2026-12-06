const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
require('dotenv').config();

const sequelize = require('./config/sequelize');
const authRoutes = require('./routes/authRoutes');
const usuarioRoutes = require('./routes/usuarioRoutes');
const creditosRoutes = require('./routes/creditosRoutes');
const publicacionRoutes = require('./routes/publicacionRoutes');
const chatbotRoutes = require('./routes/chatbotRoutes');
const calificacionRoutes = require('./routes/calificacionRoutes');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, { cors: { origin: '*' } });

app.use(cors());
app.use(express.json());

// Rutas de API
app.use('/api/auth', authRoutes);
app.use('/api/usuarios', usuarioRoutes);
app.use('/api/creditos', creditosRoutes);
app.use('/api/publicaciones', publicacionRoutes);
app.use('/api/chatbot', chatbotRoutes);
app.use('/api/calificaciones', calificacionRoutes);

// Ruta de salud
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'TIEMPOAPP backend corriendo' });
});

// Manejador de errores de subida de archivos (multer / filtro de tipo)
app.use((err, req, res, next) => {
  if (err && err.name === 'MulterError') {
    return res.status(400).json({ mensaje: 'Error al subir el archivo: ' + err.message });
  }
  if (err && err.message === 'TIPO_ARCHIVO_INVALIDO') {
    return res.status(400).json({ mensaje: 'Solo se permiten imágenes (jpg, png o webp).' });
  }
  next(err);
});

// Socket.io (Observer)
io.on('connection', (socket) => {
  console.log('Nuevo cliente conectado');
  socket.on('disconnect', () => {
    console.log('Cliente desconectado');
  });
});

const PORT = process.env.PORT || 4000;

sequelize.authenticate()
  .then(() => {
    console.log('Conexión a PostgreSQL establecida.');
    server.listen(PORT, () => {
      console.log(`Servidor escuchando en http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('No se pudo conectar a la base de datos:', err);
    process.exit(1);
  });
