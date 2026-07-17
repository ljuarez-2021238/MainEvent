class ErrorPersonalizado extends Error {
  constructor(mensaje, statusCode = 500) {
    super(mensaje);
    this.statusCode = statusCode;
    this.nombre = this.constructor.name;
  }
}

class ErrorValidacion extends ErrorPersonalizado {
  constructor(mensaje) {
    super(mensaje, 400);
  }
}

class ErrorNoAutorizado extends ErrorPersonalizado {
  constructor(mensaje = 'No autorizado') {
    super(mensaje, 401);
  }
}

class ErrorNoEncontrado extends ErrorPersonalizado {
  constructor(mensaje = 'Recurso no encontrado') {
    super(mensaje, 404);
  }
}

class ErrorConflicto extends ErrorPersonalizado {
  constructor(mensaje) {
    super(mensaje, 409);
  }
}

module.exports = {
  ErrorPersonalizado,
  ErrorValidacion,
  ErrorNoAutorizado,
  ErrorNoEncontrado,
  ErrorConflicto,
};
