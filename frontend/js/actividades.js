// actividades.js

// Dirección del servidor (backend Express)
const API_URL = "http://localhost:3000/api";

// ═══ 1. COMUNICACIÓN CON LA API ═══

async function cargarActividades() {
    const respuesta = await fetch(`${API_URL}/actividades`);
    if (!respuesta.ok) {
        throw new Error(`No se pudo cargar las actividades (estado ${respuesta.status})`);
    }
    return respuesta.json();
}

// POST: solo termina bien si el servidor confirma que guardó (respuesta.ok)
async function enviarActividad(actividad) {
    const respuesta = await fetch(`${API_URL}/actividades`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(actividad)
    });

    const datos = await respuesta.json().catch(() => ({}));

    if (!respuesta.ok) {
        const error = new Error(datos.mensaje || 'No se pudo registrar la actividad');
        error.estado = respuesta.status;
        throw error;
    }
    return datos;
}

// ═══ 2. REFERENCIAS AL DOM ═══

const elBarraFiltros = document.getElementById('barra-filtros');
const elGridActividades = document.getElementById('grid-actividades');

const formulario = document.getElementById('form-actividad');
const inputNombre = document.getElementById('nombre');
const inputCategoria = document.getElementById('categoria');
const inputUbicacion = document.getElementById('ubicacion');
const inputFecha = document.getElementById('fecha');
const inputCupos = document.getElementById('cupos');
const botonRegistrar = document.getElementById('btnRegistrar');

// ═══ 3. ESTADO DE LA PÁGINA ═══

// Actividades vigentes ya ordenadas; los filtros trabajan sobre esta lista
let actividadesVigentes = [];

// ═══ 4. FUNCIONES DE CÁLCULO ═══

// "2026-11-24" → Date en hora local (evita el desfase de zona horaria)
// La API devuelve "2026-11-24T00:00:00.000Z", por eso se toman solo los primeros 10 caracteres
function convertirFechaLocal(fechaISO) {
    const [anio, mes, dia] = fechaISO.slice(0, 10).split('-').map(Number);
    return new Date(anio, mes - 1, dia);
}

// Hoy a las 00:00, para comparar solo el día
function obtenerHoy() {
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    return hoy;
}

// Hoy como "AAAA-MM-DD" (para el atributo min del campo fecha)
function obtenerHoyISO() {
    const hoy = obtenerHoy();
    const mes = String(hoy.getMonth() + 1).padStart(2, '0');
    const dia = String(hoy.getDate()).padStart(2, '0');
    return `${hoy.getFullYear()}-${mes}-${dia}`;
}

// Activas y con fecha de hoy en adelante (las llenas SÍ se incluyen)
function filtrarVigentes(actividades, hoy) {
    return actividades.filter(actividad =>
        actividad.activa &&
        actividad.fecha &&
        convertirFechaLocal(actividad.fecha) >= hoy
    );
}

// De la más próxima a la más lejana, sobre una copia
function ordenarPorFecha(actividades) {
    return [...actividades].sort((a, b) =>
        convertirFechaLocal(a.fecha) - convertirFechaLocal(b.fecha)
    );
}

// Categorías sin repetir, en orden alfabético
function obtenerCategorias(actividades) {
    const unicas = new Set(actividades.map(actividad => actividad.categoria));
    return [...unicas].sort((a, b) => a.localeCompare(b, 'es'));
}

function filtrarPorCategoria(actividades, categoria) {
    if (categoria === 'todas') return actividades;
    return actividades.filter(actividad => actividad.categoria === categoria);
}

// "2026-12-10" → "10 dic"
function formatearFecha(fechaISO) {
    return convertirFechaLocal(fechaISO).toLocaleDateString('es-CR', {
        day: 'numeric',
        month: 'short'
    });
}

function textoCupos(cantidad) {
    if (cantidad === 0) return 'Sin cupos';
    return cantidad === 1 ? '1 cupo' : `${cantidad} cupos`;
}

// actividades.html?id=abc123 → "abc123"   |   sin id → null
function leerIdDeURL() {
    const id = new URLSearchParams(window.location.search).get('id');
    return id ? id : null;
}

// Valida el formulario. Devuelve el texto del error, o "" si todo está bien
function validarActividad(datos) {
    if (datos.nombre === '') {
        inputNombre.classList.add('error');
        return 'El nombre es obligatorio.';
    }
    inputNombre.classList.remove('error');

    if (datos.categoria === '') {
        inputCategoria.classList.add('error');
        return 'La categoría es obligatoria.';
    }
    inputCategoria.classList.remove('error');

    if (datos.ubicacion === '') {
        inputUbicacion.classList.add('error');
        return 'La ubicación es obligatoria.';
    }
    inputUbicacion.classList.remove('error');

    if (datos.fecha === '' || isNaN(convertirFechaLocal(datos.fecha))) {
        inputFecha.classList.add('error');
        return 'Seleccione una fecha válida.';
    }
    if (convertirFechaLocal(datos.fecha) < obtenerHoy()) {
        inputFecha.classList.add('error');
        return 'La fecha no puede ser anterior a hoy.';
    }
    inputFecha.classList.remove('error');

    if (!Number.isInteger(datos.cupos) || datos.cupos <= 0) {
        inputCupos.classList.add('error');
        return 'Los cupos deben ser un número entero mayor que cero.';
    }
    inputCupos.classList.remove('error');

    return '';
}

// ═══ 5. FUNCIONES DE RENDER ═══

// Crea una etiqueta con clase y texto
function crearElemento(etiqueta, clase, texto) {
    const elemento = document.createElement(etiqueta);
    if (clase) elemento.className = clase;
    if (texto !== undefined) elemento.textContent = texto;
    return elemento;
}

// Devuelve el HTML de una tarjeta como texto (template literal)
function crearTarjetaActividad(actividad) {
    const claseLlena = actividad.cupos === 0 ? 'tarjeta-actividad--llena' : '';

    const imagen = actividad.imagen
        ? `<img src="${actividad.imagen}" alt="" loading="lazy">`
        : '';

    const organizacion = actividad.organizacion
        ? `<span class="organizacion-nombre">${actividad.organizacion}</span>`
        : '';

    return `
        <article class="tarjeta-actividad ${claseLlena}" data-id="${actividad._id}">
            <div class="tarjeta-imagen-wrapper">
                ${imagen}
                <span class="categoria-badge">${actividad.categoria}</span>
            </div>
            <div class="tarjeta-info-wrapper">
                ${organizacion}
                <h3 class="actividad-titulo">${actividad.nombre}</h3>
                <div class="actividad-detalles-meta">
                    <p class="detalle-item">${actividad.ubicacion}</p>
                    <p class="detalle-item">${formatearFecha(actividad.fecha)}</p>
                </div>
                <hr class="linea-divisoria">
                <div class="tarjeta-footer-fila">
                    <span class="cupos-info">${textoCupos(actividad.cupos)}</span>
                    <a href="actividades.html?id=${actividad._id}" class="link-ver-actividad"
                       aria-label="Ver actividad: ${actividad.nombre}">Ver actividad</a>
                </div>
            </div>
        </article>
    `;
}

// Filtros

function crearBotonFiltro(texto, categoria) {
    const boton = crearElemento('button', 'btn-filtro', texto);
    boton.type = 'button';
    boton.dataset.categoria = categoria;
    boton.setAttribute('aria-pressed', 'false');
    return boton;
}

function renderFiltros(categorias) {
    const botones = [
        crearBotonFiltro('Todas', 'todas'),
        ...categorias.map(categoria => crearBotonFiltro(categoria, categoria))
    ];
    elBarraFiltros.replaceChildren(...botones);
    marcarFiltroActivo('todas');
}

// Marca visualmente (class) y para lectores de pantalla (aria-pressed)
function marcarFiltroActivo(categoria) {
    elBarraFiltros.querySelectorAll('.btn-filtro').forEach(boton => {
        const activo = boton.dataset.categoria === categoria;
        boton.classList.toggle('active', activo);
        boton.setAttribute('aria-pressed', String(activo));
    });
}

// Lista

function renderActividades(actividades) {
    if (actividades.length === 0) {
        renderMensaje('No hay actividades en esta categoría por ahora.');
        return;
    }
    elGridActividades.innerHTML = actividades
        .map(actividad => crearTarjetaActividad(actividad))
        .join('');
}

function renderMensaje(texto) {
    elGridActividades.innerHTML = `<p class="mensaje-estado">${texto}</p>`;
}

// Llega desde inicio con ?id= → scroll a la tarjeta y resaltarla
function resaltarActividad(id) {
    const tarjeta = elGridActividades.querySelector(`[data-id="${CSS.escape(id)}"]`);
    if (!tarjeta) return;

    tarjeta.classList.add('tarjeta-actividad--resaltada');
    tarjeta.setAttribute('tabindex', '-1');
    tarjeta.focus({ preventScroll: true });
    tarjeta.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

// ═══ 6. EVENTOS ═══

// Un solo listener en la barra para todos los botones (delegación de eventos)
function manejarClickFiltro(evento) {
    const boton = evento.target.closest('.btn-filtro');
    if (!boton) return;

    const categoria = boton.dataset.categoria;
    marcarFiltroActivo(categoria);
    renderActividades(filtrarPorCategoria(actividadesVigentes, categoria));
}

function tituloSegunEstado(estado) {
    if (estado === 400) return 'Datos incompletos o inválidos';
    if (estado === 404) return 'No encontrado';
    return 'Error del servidor';
}

async function manejarEnvio(evento) {
    evento.preventDefault();

    const datos = {
        nombre: inputNombre.value.trim(),
        categoria: inputCategoria.value.trim(),
        ubicacion: inputUbicacion.value.trim(),
        fecha: inputFecha.value,
        cupos: Number(inputCupos.value)
    };

    const error = validarActividad(datos);

    if (error !== '') {
        Swal.fire({
            icon: 'error',
            title: 'Error en el registro',
            text: error,
            confirmButtonText: 'Aceptar',
            confirmButtonColor: '#d33'
        });
        return;
    }

    // Evita clics duplicados mientras se envía
    botonRegistrar.disabled = true;
    botonRegistrar.textContent = 'Guardando...';

    try {
        await enviarActividad(datos);

        await Swal.fire({
            icon: 'success',
            title: 'Actividad registrada',
            text: 'La actividad se guardó correctamente.',
            confirmButtonText: 'Aceptar',
            confirmButtonColor: '#285b45'
        });

        formulario.reset();
        await mostrarActividades();

    } catch (error) {
        console.error(error);

        // Sin error.estado significa que nunca llegó respuesta del servidor
        const sinConexion = error.estado === undefined;

        Swal.fire({
            icon: 'error',
            title: sinConexion ? 'Sin conexión con el servidor' : tituloSegunEstado(error.estado),
            text: sinConexion
                ? 'No se pudo conectar con el servidor. Verifique que esté encendido.'
                : error.message,
            confirmButtonText: 'Aceptar',
            confirmButtonColor: '#d33'
        });

    } finally {
        botonRegistrar.disabled = false;
        botonRegistrar.textContent = 'Registrar actividad';
    }
}

// ═══ 7. INICIO ═══

async function mostrarActividades() {
    try {
        const actividades = await cargarActividades();
        actividadesVigentes = ordenarPorFecha(filtrarVigentes(actividades, obtenerHoy()));

        if (actividadesVigentes.length === 0) {
            elBarraFiltros.hidden = true;
            renderMensaje('Por ahora no hay actividades publicadas. Vuelve pronto.');
            return;
        }

        elBarraFiltros.hidden = false;
        renderFiltros(obtenerCategorias(actividadesVigentes));
        renderActividades(actividadesVigentes);

        const idSolicitado = leerIdDeURL();
        if (idSolicitado !== null) {
            resaltarActividad(idSolicitado);
        }
    } catch (error) {
        console.error(error);
        elBarraFiltros.hidden = true;
        renderMensaje('No pudimos cargar las actividades. Verifica que el servidor esté encendido e intenta de nuevo.');
    }
}

inputFecha.min = obtenerHoyISO();
elBarraFiltros.addEventListener('click', manejarClickFiltro);
formulario.addEventListener('submit', manejarEnvio);

mostrarActividades();