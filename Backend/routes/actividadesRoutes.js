"use strict";

const express = require('express');
const router = express.Router();

const Actividad = require("../models/actividadModel");

router.get("/actividades", async (req, res) => {
    try {
        const actividades = await Actividad.find().sort({ fecha: 1 });
        res.json(actividades);
    } catch (error) {
        res.status(500).json({
            mensaje: "Error al consultar actividades"
        });
    }
});

//http:localhost:3000/api/actividades
router.get("/actividades/:id", async (req, res) => {
    try {
        let id = req.params.id;
        let actividad = await Actividad.findById(id);

        if (!actividad) {
            return res.status(404).json({
                mensaje: 'Actividad no encontrada'
            });
        }

        res.json(actividad);

    } catch (error) {
        res.status(error.name === "CastError" ? 400 : 500)
            .json({
                mensaje: "Error al consultar la actividad"
            });
    }

});

router.post('/actividades', async (req, res) => {
    try {

        let datos = req.body || {};

        let nombre = datos.nombre;
        let categoria = datos.categoria;
        let ubicacion = datos.ubicacion;
        let fecha = datos.fecha;
        let cupos = Number(datos.cupos);

        if (typeof nombre !== "string" || nombre.trim() === "" ||
            typeof categoria !== "string" || categoria.trim() === "" ||
            typeof ubicacion !== "string" || ubicacion.trim() === "") {

            return res.status(400).json({
                mensaje: "Nombre, categoría y ubicación son obligatorios"
            });
        }

        if (!fecha || isNaN(new Date(fecha))) {
            return res.status(400).json({
                mensaje: "La fecha no es válida"
            });
        }

        if (!Number.isInteger(cupos) || cupos <= 0) {
            return res.status(400).json({
                mensaje: "Los cupos deben ser un número entero mayor que cero"
            });
        }

        let actividad = new Actividad({
            nombre: nombre,
            categoria: categoria,
            ubicacion: ubicacion,
            fecha: fecha,
            cupos: cupos
        });

        await actividad.save();

        res.status(201).json({
            mensaje: 'Actividad registrada corrrectamente',
            actividad
        });
    } catch (error) {
        res.status(error.name === "ValidationError" ? 400 : 500)
            .json({
                mensaje: error.message
            });
    }

});

module.exports = router;



