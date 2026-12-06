const express = require('express');
const router = express.Router();
const usuarioController = require('../controllers/usuarioController');
const auth = require('../middleware/auth');
const upload = require('../middleware/upload');

router.get('/', auth, usuarioController.listar);
router.get('/:id', auth, usuarioController.obtenerPorId);
router.put('/:id', auth, usuarioController.actualizar);
router.post('/:id/avatar', auth, upload.single('avatar'), usuarioController.subirAvatar);
router.delete('/:id/avatar', auth, usuarioController.eliminarAvatar);
router.delete('/:id', auth, usuarioController.eliminar);

module.exports = router;
