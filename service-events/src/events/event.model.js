import { Schema, model } from 'mongoose';

const eventSchema = new Schema(
  {
    nombre: {
      type: String,
      required: [true, 'El nombre del evento es obligatorio'],
      trim: true,
      maxLength: [100, 'El nombre no puede exceder 100 caracteres'],
    },
    fecha: {
      type: Date,
      required: [true, 'La fecha es obligatoria'],
    },
    lugar: {
      type: String,
      required: [true, 'El lugar es obligatorio'],
      trim: true,
      maxLength: [100, 'El lugar no puede exceder 100 caracteres'],
    },
    capacidad: {
      type: Number,
      required: [true, 'La capacidad es obligatoria'],
      min: [1, 'La capacidad debe ser mayor o igual a 1'],
      max: [5, 'La capacidad no puede exceder 5'],
    },
    creadorId: {
      type: String,
      required: [true, 'El creador del evento es obligatorio'],
      trim: true,
    },
    creadorNombre: {
      type: String,
      trim: true,
      default: '',
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

eventSchema.index({ fecha: 1 });
eventSchema.index({ lugar: 1 });
eventSchema.index({ nombre: 1 });

export default model('Evento', eventSchema);
