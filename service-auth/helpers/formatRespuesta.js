const formatRespuestaExito = (data, mensaje = null) => {
  return {
    success: true,
    ...(mensaje && { message: mensaje }),
    data,
  };
};

const formatRespuestaError = (mensaje, detalles = null) => {
  return {
    success: false,
    error: mensaje,
    ...(detalles && { details: detalles }),
  };
};

module.exports = {
  formatRespuestaExito,
  formatRespuestaError,
};
