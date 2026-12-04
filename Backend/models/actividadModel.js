"use strict";

const mongoose = require("mongoose");

const actividadSchema = new mongoose.Schema({
    nombre: {
        type: String,
        required: true,
        trim: true
    },
    categoria: {
        type: String,
        required: true,
        trim: true
    },
    ubicacion: {
        type: String,
        required: true,
        trim: true
    },
    fecha: {
        type: Date,
        required: true
    },
    cupos: {
        type: Number,
        required: true,
        min: 0
    },
    activa: {
        type: Boolean,
        default: true
    },
    organizacion: {
        type: String,
        trim: true
    },
    imagen: {
        type: String,
        default: ""
    }
});

module.exports = mongoose.model("Actividad", actividadSchema, "actividades");