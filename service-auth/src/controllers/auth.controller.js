const { body } = require('express-validator');
const Usuario = require('../models/Usuario');
const { hashPassword, verifyPassword } = require('../../helpers/hashPassword');
const { generarJWT } = require('../../helpers/generarJWT');
const { formatRespuestaExito, formatRespuestaError } = require('../../helpers/formatRespuesta');
const { ErrorPersonalizado } = require('../../middlewares/errorHandler');
const logger = require('../../utils/logger');

/**
 * POST /auth/register
 * Registrar un nuevo usuario
 */
const registro = async (req, res, next) => {
  try {
    const { nombre, correo, password } = req.body;

    // Log para debug
    logger.debug(`Registro attempt: nombre=${nombre}, correo=${correo}`);

    // Validar que los campos existan
    if (!nombre || !correo || !password) {
      return res.status(400).json(
        formatRespuestaError('Nombre, correo y contraseña son requeridos')
      );
    }

    // Verificar que el email no exista
    const usuarioExistente = await Usuario.findOne({ correo: correo.toLowerCase() });
    if (usuarioExistente) {
      return res.status(409).json(
        formatRespuestaError('El correo ya está registrado')
      );
    }

    // Hashear contraseña
    const passwordHash = await hashPassword(password);

    // Crear nuevo usuario
    const nuevoUsuario = new Usuario({
      nombre,
      correo: correo.toLowerCase(),
      password: passwordHash,
    });

    await nuevoUsuario.save();

    logger.info(`Nuevo usuario registrado: ${correo}`);

    // Responder sin exponer el password
    const usuarioRespuesta = nuevoUsuario.toJSON();

    res.status(201).json(
      formatRespuestaExito({
        usuario: usuarioRespuesta,
      })
    );
  } catch (error) {
    logger.error(`Error en registro: ${error.message}`);
    next(error);
  }
};

/**
 * POST /auth/login
 * Iniciar sesión y generar JWT
 */
const login = async (req, res, next) => {
  try {
    const { correo, password } = req.body;

    // Buscar usuario y incluir password (select: false por defecto)
    const usuario = await Usuario.findOne({ correo: correo.toLowerCase() }).select('+password');

    if (!usuario) {
      return res.status(401).json(
        formatRespuestaError('Credenciales inválidas')
      );
    }

    // Verificar contraseña
    const passwordValido = await verifyPassword(password, usuario.password);

    if (!passwordValido) {
      return res.status(401).json(
        formatRespuestaError('Credenciales inválidas')
      );
    }

    // Generar JWT
    const token = generarJWT({
      id: usuario._id.toString(),
      correo: usuario.correo,
    });

    logger.info(`Login exitoso: ${correo}`);

    // Respuesta sin password
    const usuarioRespuesta = usuario.toJSON();

    res.status(200).json(
      formatRespuestaExito({
        token,
        usuario: usuarioRespuesta,
      })
    );
  } catch (error) {
    next(error);
  }
};

// Validadores de express-validator
const validarRegistro = () => [
  body('nombre')
    .trim()
    .notEmpty().withMessage('El nombre es requerido')
    .isLength({ min: 2 }).withMessage('El nombre debe tener al menos 2 caracteres'),
  body('correo')
    .isEmail().withMessage('Email inválido')
    .normalizeEmail(),
  body('password')
    .isLength({ min: 6 }).withMessage('La contraseña debe tener al menos 6 caracteres'),
];

const validarLogin = () => [
  body('correo')
    .isEmail().withMessage('Email inválido')
    .normalizeEmail(),
  body('password')
    .notEmpty().withMessage('La contraseña es requerida'),
];

module.exports = {
  registro,
  login,
  validarRegistro,
  validarLogin,
};
