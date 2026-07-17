import { body, param } from 'express-validator';
import { validateJWT } from './validate-JWT.js';
import { checkValidators } from './check-validators.js';

export const validateCreateEvent = [
  validateJWT,

  body('nombre')
    .trim()
    .notEmpty()
    .withMessage('El nombre del evento es obligatorio')
    .isLength({ min: 2, max: 100 })
    .withMessage('El nombre debe tener entre 2 y 100 caracteres'),

  body('fecha')
    .notEmpty()
    .withMessage('La fecha es obligatoria')
    .isISO8601()
    .withMessage('La fecha debe ser una fecha ISO válida'),

  body('lugar')
    .trim()
    .notEmpty()
    .withMessage('El lugar es obligatorio')
    .isLength({ min: 2, max: 100 })
    .withMessage('El lugar debe tener entre 2 y 100 caracteres'),

  body('capacidad')
    .notEmpty()
    .withMessage('La capacidad es obligatoria')
    .isInt({ min: 1, max: 5 })
    .withMessage('La capacidad debe ser un número entero entre 1 y 5'),

  checkValidators,
];

export const validateUpdateEvent = [
  validateJWT,

  body('nombre')
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('El nombre debe tener entre 2 y 100 caracteres'),

  body('fecha')
    .optional()
    .isISO8601()
    .withMessage('La fecha debe ser una fecha ISO válida'),

  body('lugar')
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('El lugar debe tener entre 2 y 100 caracteres'),

  body('capacidad')
    .optional()
    .isInt({ min: 1, max: 5 })
    .withMessage('La capacidad debe ser un número entero entre 1 y 5'),

  checkValidators,
];

export const validateEventId = [
  validateJWT,
  param('id').isMongoId().withMessage('ID de evento no válido'),
  checkValidators,
];
