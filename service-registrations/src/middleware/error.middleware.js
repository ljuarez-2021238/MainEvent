export const handleErrors = (err, req, res, next) => {
  console.error(err);

  if (err.statusCode === 404) {
    return res.status(404).json({
      success: false,
      error: err.message || 'No encontrado',
    });
  }

  if (err.statusCode === 503) {
    return res.status(503).json({
      success: false,
      error: err.message || 'Servicio no disponible',
    });
  }

  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors)
      .map((errorItem) => errorItem.message)
      .join(', ');
    return res.status(400).json({
      success: false,
      error: messages,
    });
  }

  if (err.name === 'CastError') {
    return res.status(400).json({
      success: false,
      error: 'ID inválido',
    });
  }

  if (err.code === 11000) {
    return res.status(409).json({
      success: false,
      error: 'Ya existe una inscripción para este usuario en este evento',
    });
  }

  return res.status(500).json({
    success: false,
    error: err.message || 'Error interno del servidor',
  });
};
