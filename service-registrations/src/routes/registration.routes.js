import express from 'express';
import {
  createRegistration,
  deleteRegistration,
  getAttendees,
  getAvailableEvents,
  getFullEvents,
  getSummary,
  getMyRegistrations,
  healthCheck,
} from '../controllers/registration.controller.js';
import { validateJWT } from '../middleware/auth.middleware.js';
import { checkValidators } from '../middleware/validator.middleware.js';
import { registrationValidators } from '../validations/registration.validation.js';

const router = express.Router();

router.get('/health', healthCheck);

router.post(
  '/registrations',
  validateJWT,
  registrationValidators,
  checkValidators,
  createRegistration
);

router.delete('/registrations/:id', validateJWT, deleteRegistration);
router.get('/events/:eventoId/attendees', validateJWT, getAttendees);
router.get('/events/available', validateJWT, getAvailableEvents);
router.get('/events/full', validateJWT, getFullEvents);
router.get('/summary', validateJWT, getSummary);
router.get('/registrations/me', validateJWT, getMyRegistrations);

export default router;
