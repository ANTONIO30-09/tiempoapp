const express = require('express');
const router = express.Router();
const calificacionController = require('../controllers/calificacionController');
const auth = require('../middleware/auth');

router.post('/', auth, calificacionController.crear);
router.get('/usuario/:id', auth, calificacionController.listarPorUsuario);
router.get('/usuario/:id/emitidas', auth, calificacionController.listarEmitidasPorUsuario);
router.put('/:id', auth, calificacionController.actualizar);
router.delete('/:id', auth, calificacionController.eliminar);

module.exports = router;
