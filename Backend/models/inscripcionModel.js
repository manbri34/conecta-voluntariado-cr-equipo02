"use strict";

const mongoose = require("mongoose");

const inscripcionSchema = new mongoose.Schema({
    nombre: {
        type: String,
        required: true
    },
    correo: {
        type: String,
        required: true
    },
    telefono: {
        type: String,
        required: true
    },
    motivacion: {
        type: String,
        required: true
    },
    referencia: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Actividad",
        required: true
    },
    estado: {
        type: String,
        default: "Pendiente"
    },
    fecha_registro: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model("Inscripcion", inscripcionSchema, "inscripciones");