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
    fecha: {
        type: Date,
        required: true
    },
    categoria: {
        type: String,
        required: true,
        trim: true
    },
    categoria: {
        type: String,
        required: true,
        trim: true
    },
    fecha: {
        type: Date,
        required: true
    },
    categoria: {
        type: String,
        required: true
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
    cuposDisponibles: {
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
        type: String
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