"use strict";

const API_URL = "http://localhost:3000/api";

const titulo = document.querySelector('#titulo');
titulo.textContent = "Nueva Inscripción";

const formulario = document.querySelector('#form-inscripcion');
const selectActividad = document.querySelector('#actividad');
const mensajeFormulario = document.querySelector('#mensaje-formulario');
const detalleActividad = document.querySelector('#detalle-actividad');
const botonRegistrar = document.querySelector('#btnRegistrar');
const listaInscripciones = document.querySelector('#lista-inscripciones');

const inputNombre = document.querySelector('#nombre');
const inputCorreo = document.querySelector('#correo');
const inputTelefono = document.querySelector('#telefono');
const inputMotivacion = document.querySelector('#motivacion');
const inputConfirmacion = document.querySelector('#terminos');

let actividades = [];

selectActividad.addEventListener('change', () => {

    mostrarDetalle();
});

formulario.addEventListener('submit', async event => {

    event.preventDefault();

    let error = validar();

    if (error !== "") {

        Swal.fire({
            "icon": "error",
            "title": "Error en el registro",
            "text": error,
            "confirmButtonText": "Aceptar",
            "confirmButtonColor": '#d33'
        });

        return;

    }

    let inscripcion = {
        "nombre": inputNombre.value.trim(),
        "correo": inputCorreo.value.trim(),
        "telefono": inputTelefono.value.trim(),
        "referencia": selectActividad.value,
        "motivacion": inputMotivacion.value.trim()
    };

    // Evita clics duplicados mientras se envía
    botonRegistrar.disabled = true;
    botonRegistrar.textContent = "Enviando...";

    try {

        const respuesta = await fetch(`${API_URL}/inscripciones`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(inscripcion)
        });

        const datos = await respuesta.json().catch(() => ({}));


        if (!respuesta.ok) {

            Swal.fire({
                "icon": "error",
                "title": tituloSegunEstado(respuesta.status),
                "text": datos.mensaje || "No se pudo registrar la inscripción.",
                "confirmButtonText": "Aceptar",
                "confirmButtonColor": '#d33'
            });

            return;
        }

        await Swal.fire({
            "icon": "success",
            "title": "Registro Exitoso",
            "text": "Su solicitud fue registrada con estado Pendiente.",
            "confirmButtonText": "Aceptar",
            "confirmButtonColor": '#285b45'
        });

        formulario.reset();
        detalleActividad.innerHTML = "";

        await cargarInscripciones();

    } catch (error) {

        console.log(error);

        Swal.fire({
            "icon": "error",
            "title": "Sin conexión con el servidor",
            "text": "No se pudo conectar con el servidor. Verifique que esté encendido.",
            "confirmButtonText": "Aceptar",
            "confirmButtonColor": '#d33'
        });

    } finally {

        botonRegistrar.disabled = false;
        botonRegistrar.textContent = "Registrar inscripción";
    }
});


function tituloSegunEstado(estado) {

    if (estado === 400) return "Datos incompletos o inválidos";
    if (estado === 404) return "Actividad no encontrada";
    return "Error del servidor";
}


function validar() {

    let nombre = inputNombre.value.trim();
    let correo = inputCorreo.value.trim();
    let telefono = inputTelefono.value.trim();
    let motivacion = inputMotivacion.value.trim();
    let idActividad = selectActividad.value;

    const regexCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const regexTelefono = /^[0-9]{8}$/;

    if (nombre === "" || nombre.length < 3) {

        inputNombre.classList.add("error");

        return "El nombre es obligatorio y debe tener al menos 3 caracteres.";

    } else {

        inputNombre.classList.remove("error");
    }


    if (correo === "" || !regexCorreo.test(correo)) {

        inputCorreo.classList.add("error");

        return "Ingrese un correo electrónico válido.";

    } else {

        inputCorreo.classList.remove("error");
    }


    if (!regexTelefono.test(telefono)) {

        inputTelefono.classList.add("error");

        return "El teléfono debe contener exactamente 8 dígitos.";

    } else {

        inputTelefono.classList.remove("error");
    }


    let actividadValida = actividades.find(actividad => {

        return actividad._id === idActividad &&
            actividad.activa === true &&
            actividad.cupos > 0;
    });

    if (idActividad === "" || !actividadValida) {

        selectActividad.classList.add("error");

        return "Debe seleccionar una actividad válida con cupos disponibles.";

    } else {

        selectActividad.classList.remove("error");
    }


    if (motivacion.length < 20) {

        inputMotivacion.classList.add("error");

        return "La motivación debe contener al menos 20 caracteres.";

    } else {

        inputMotivacion.classList.remove("error");
    }

    if (!inputConfirmacion.checked) {

        inputConfirmacion.classList.add("error");

        return "Debe confirmar que la información ingresada es correcta.";

    } else {

        inputConfirmacion.classList.remove("error");
    }

    return "";
};

// "2026-12-10T00:00:00.000Z" → "10 de diciembre de 2026"
function formatearFecha(fechaISO) {

    let [anio, mes, dia] = fechaISO.slice(0, 10).split('-').map(Number);

    return new Date(anio, mes - 1, dia).toLocaleDateString('es-CR', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
    });
}

function mostrarDetalle() {

    let actividad = actividades.find(a => a._id === selectActividad.value);

    if (!actividad) {

        detalleActividad.innerHTML = "";

        return;
    }

    detalleActividad.innerHTML = `
        <strong>${actividad.nombre}</strong><br>
        ${actividad.ubicacion} · ${formatearFecha(actividad.fecha)} · ${actividad.cupos} cupos
    `;
}


async function cargarActividades() {

    try {

        const respuesta = await fetch(`${API_URL}/actividades`);

        if (!respuesta.ok) {

            throw new Error('No fue posible cargar las actividades');
        }

        actividades = await respuesta.json();

        let actividadesDisponibles = actividades.filter(actividad => {

            return actividad.activa === true && actividad.cupos > 0;
        });

        selectActividad.innerHTML = `
            <option value="">
                Seleccione una actividad
            </option>
        `;

        actividadesDisponibles.forEach(actividad => {

            let opcion = `
                <option value="${actividad._id}">
                    ${actividad.nombre}
                </option>
            `;

            selectActividad.innerHTML += opcion;
        });


    } catch (error) {

        console.log(error);

        Swal.fire({
            "icon": "error",
            "title": "Error al cargar actividades",
            "text": "No fue posible cargar las actividades disponibles. Verifique que el servidor esté encendido.",
            "confirmButtonText": "Aceptar",
            "confirmButtonColor": '#d33'
        });
    }
};

async function cargarInscripciones() {

    try {

        const respuesta = await fetch(`${API_URL}/inscripciones`);

        if (!respuesta.ok) {

            throw new Error('No fue posible cargar las inscripciones');
        }

        let inscripciones = await respuesta.json();

        if (inscripciones.length === 0) {

            listaInscripciones.innerHTML = `<p class="mensaje-lista">Todavía no hay solicitudes registradas.</p>`;

            return;
        }

        let elementos = inscripciones.map(inscripcion => {

            let nombreActividad = inscripcion.referencia
                ? inscripcion.referencia.nombre
                : "Actividad no disponible";

            return `
                <li>
                    <span class="insc-nombre">${inscripcion.nombre}</span>
                    <span class="insc-actividad">${nombreActividad}</span>
                    <span class="insc-estado">${inscripcion.estado}</span>
                </li>
            `;
        }).join("");

        listaInscripciones.innerHTML = `<ul class="lista-inscripciones">${elementos}</ul>`;

    } catch (error) {

        console.log(error);

        listaInscripciones.innerHTML = `<p class="mensaje-lista">No se pudo cargar el listado de solicitudes. Verifique que el servidor esté encendido.</p>`;
    }
};


cargarActividades();
cargarInscripciones();