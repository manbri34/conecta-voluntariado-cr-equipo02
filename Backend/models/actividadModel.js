"use strict";

const mongoose = require("mongoose");

const actividadSchema = new mongoose.Schema({
    nombre: {
        type: String,
        required: true
    },
    categoria: {
        type: String,
        required: true
    },
    ubicacion: {
        type: String,
        required: true
    },
    fecha: {
        type: Date,
        required: true
    },
    cupos: {
        type: Number,
        required: true,
        min: 1
    },
    activa: {
        type: Boolean,
        default: true
    },
    organizacion: {
        type: String,
        default: ""
    },
    imagen: {
        type: String,
        default: ""
    }
});

module.exports = mongoose.model("Actividad", actividadSchema, "actividades");