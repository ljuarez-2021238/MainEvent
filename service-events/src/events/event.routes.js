import { Router } from 'express';
import {
  createEventController,
  deleteEventController,
  getEventByIdController,
  getEventsController,
  updateEventController,
} from './event.controller.js';
import {
  validateCreateEvent,
  validateEventId,
  validateUpdateEvent,
} from '../../middlewares/event-validator.js';

const router = Router();

router.get('/', getEventsController);
router.get('/:id', validateEventId, getEventByIdController);
router.post('/', validateCreateEvent, createEventController);
router.put('/:id', validateEventId, validateUpdateEvent, updateEventController);
router.delete('/:id', validateEventId, deleteEventController);

export default router;
