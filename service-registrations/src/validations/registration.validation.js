import { body } from 'express-validator';

export const registrationValidators = [
  body('eventoId')
    .trim()
    .notEmpty()
    .withMessage('eventoId es requerido')
    .isLength({ min: 24, max: 24 })
    .withMessage('eventoId debe ser un ObjectId válido (24 caracteres)')
];
