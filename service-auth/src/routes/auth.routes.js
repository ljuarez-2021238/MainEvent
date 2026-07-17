const express = require('express');
const validarCampos = require('../../middlewares/validarCampos');
const {
  registro,
  login,
  validarRegistro,
  validarLogin,
} = require('../controllers/auth.controller');

const router = express.Router();

/**
 * POST /auth/register
 * Registrar nuevo usuario
 */
router.post(
  '/register',
  validarRegistro(),
  validarCampos,
  registro
);

/**
 * POST /auth/login
 * Iniciar sesión
 */
router.post(
  '/login',
  validarLogin(),
  validarCampos,
  login
);

module.exports = router;
