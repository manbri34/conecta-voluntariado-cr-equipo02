"use strict";

const express = require('express');
const router = express.Router();

const Inscripcion = require("../models/inscripcionModel");
const Actividad = require("../models/actividadModel");

//http://localhost:3000/api/inscripciones

router.get("/inscripciones", async (req, res) => {
    try {
        const inscripciones = await Inscripcion.find()
            .select("nombre referencia estado fecha_registro")
            .populate("referencia", "nombre")
            .sort({ fecha_registro: -1 });

        res.status(200).json(inscripciones);
    } catch (error) {
        res.status(500).json({
            mensaje: "Error al consultar inscripciones"
        });
    }
});

router.post('/inscripciones', async (req, res) => {
    try {

        let datos = req.body || {};

        let nombre = datos.nombre;
        let correo = datos.correo;
        let telefono = String(datos.telefono || "");
        let motivacion = datos.motivacion;
        let referencia = datos.referencia;

        const regexCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const regexTelefono = /^[0-9]{8}$/;

        if (typeof nombre !== "string" || nombre.trim().length < 3) {
            return res.status(400).json({
                mensaje: "El nombre debe tener al menos 3 caracteres"
            });
        }

        if (typeof correo !== "string" || !regexCorreo.test(correo.trim())) {
            return res.status(400).json({
                mensaje: "El correo no es válido"
            });
        }

        if (!regexTelefono.test(telefono)) {
            return res.status(400).json({
                mensaje: "El teléfono debe tener exactamente 8 dígitos"
            });
        }

        if (typeof motivacion !== "string" || motivacion.trim().length < 20) {
            return res.status(400).json({
                mensaje: "La motivación debe tener al menos 20 caracteres"
            });
        }

        if (!referencia) {
            return res.status(400).json({
                mensaje: "Debe seleccionar una actividad"
            });
        }

        let actividad = await Actividad.findById(referencia);

        if (!actividad) {
            return res.status(404).json({
                mensaje: "La actividad seleccionada no existe"
            });
        }

        let inscripcion = new Inscripcion({
            nombre: nombre,
            correo: correo,
            telefono: telefono,
            motivacion: motivacion,
            referencia: actividad._id
        });

        await inscripcion.save();

        res.status(201).json({
            mensaje: 'Inscripción registrada correctamente',
            inscripcion
        });
    } catch (error) {
        res.status(error.name === "CastError" ? 400 :
            error.name === "ValidationError" ? 400 : 500)
            .json({
                mensaje: error.message
            });
    }

});

module.exports = router;