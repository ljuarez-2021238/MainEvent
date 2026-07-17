import axios from 'axios';

const eventsBaseURL = (process.env.EVENTS_SERVICE_URL || 'http://localhost:4002/EventService/v1').replace(/\/+$/, '');

const eventsClient = axios.create({
  baseURL: eventsBaseURL,
  timeout: 5000,
  headers: {
    'Content-Type': 'application/json',
  },
});

eventsClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 404) {
      const notFoundError = new Error('Evento no encontrado');
      notFoundError.statusCode = 404;
      throw notFoundError;
    }

    if (error.code === 'ECONNREFUSED' || error.code === 'ETIMEDOUT') {
      const unavailableError = new Error('Servicio de eventos no disponible');
      unavailableError.statusCode = 503;
      throw unavailableError;
    }

    throw error;
  }
);

export default eventsClient;
