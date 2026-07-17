import mongoose from 'mongoose';

/**
 * Modelo Inscripcion
 * Administra las inscripciones de usuarios a eventos
 */
const inscripcionSchema = new mongoose.Schema(
  {
    eventoId: {
      type: String,
      required: [true, 'eventoId es requerido'],
      description: 'Referencia lógica al _id del evento en service-events (no es ObjectId)',
    },
    usuarioId: {
      type: String,
      required: [true, 'usuarioId es requerido'],
      description: 'Extraído del payload del JWT',
    },
    fechaInscripcion: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// Índice compuesto único para evitar inscripciones duplicadas
inscripcionSchema.index({ eventoId: 1, usuarioId: 1 }, { unique: true });

// Índice para búsquedas por evento
inscripcionSchema.index({ eventoId: 1 });

// Índice para búsquedas por usuario
inscripcionSchema.index({ usuarioId: 1 });

const Inscripcion = mongoose.model('Inscripcion', inscripcionSchema);

export default Inscripcion;
