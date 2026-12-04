# ConectaVoluntariado CR

Aplicación web para consultar oportunidades de voluntariado en Costa Rica, registrar nuevas actividades y enviar solicitudes de inscripción. Los datos se guardan en MongoDB, por lo que se conservan al recargar la página y al reiniciar el servidor.

## Información del curso

- **Universidad:** Universidad Cenfotec
- **Curso:** SOFT-11 – Proyecto Integrador 1
- **Sección:** SCV1
- **Periodo:** 2026-C3
- **Docente:** José Pablo Monestel Gamboa
- **Equipo:** 02

## Integrantes

- Manfred Briceño Sánchez
- Lucía Segura Acuña

## Tecnologías

| Capa | Tecnología |
|---|---|
| Frontend | HTML5, CSS3, JavaScript (`fetch`, DOM, template literals), SweetAlert2 |
| Backend | Node.js, Express, cors, body-parser, dotenv |
| Base de datos | MongoDB Atlas con Mongoose |
| Desarrollo | nodemon, Live Server, Git y GitHub |

## Versiones

| Tag | Descripción |
|---|---|
| `avance-1` | ERS v1.0 – línea base de requisitos |
| `avance-2` | Frontend con HTML, CSS y JavaScript (datos desde JSON, sin backend) |
| `entrega-final` | Integración frontend + backend + MongoDB (esta versión) |

---

## Requisitos previos

- [Node.js](https://nodejs.org/) (versión 18 o superior) y npm.
- [Visual Studio Code](https://code.visualstudio.com/) con la extensión **Live Server**.
- Una base de datos MongoDB, por ejemplo un clúster gratuito de [MongoDB Atlas](https://www.mongodb.com/atlas), con un usuario creado y la IP del equipo autorizada en *Network Access*.
- Conexión a internet (SweetAlert2 se carga por CDN).
- Una herramienta para probar la API: Thunder Client (extensión de VS Code) o Postman.

## Instalación

1. Clonar el repositorio:

   ```bash
   git clone https://github.com/manbri34/conecta-voluntariado-cr-equipo02.git
   cd conecta-voluntariado-cr-equipo02
   ```

2. Instalar las dependencias del backend:

   ```bash
   cd Backend
   npm install
   ```

## Configuración del archivo `.env`

El archivo `.env` **no se sube a GitHub** porque contiene credenciales. Dentro de la carpeta `Backend`:

1. Copiar `.env.example` y renombrar la copia como `.env`.
2. Completar los valores:

   ```env
   PORT=3000
   MONGODB_URI=mongodb+srv://<usuario>:<contraseña>@<cluster>.mongodb.net/<nombre-base-de-datos>
   ```

   - `PORT`: puerto del servidor. El frontend espera el **3000**.
   - `MONGODB_URI`: cadena de conexión de MongoDB Atlas. Se obtiene en Atlas → *Connect* → *Drivers*.

## Cómo ejecutar

### 1. Iniciar el backend

Desde la carpeta `Backend`:

```
node.js server
```
Si todo está bien, la terminal muestra:

```
Conectado a MongoDB
Servidor ejecutándose en http://localhost:3000
```

## Estructura del proyecto

```
conecta-voluntariado-cr-equipo02/
├── Backend/
│   ├── server.js                  Crea la app Express, middleware, rutas y conexión a MongoDB
│   ├── routes/
│   │   ├── actividadesRoutes.js   Endpoints de actividades
│   │   └── inscripcionesRoutes.js Endpoints de inscripciones
│   ├── models/
│   │   ├── actividadModel.js      Schema Mongoose de Actividad
│   │   └── inscripcionModel.js    Schema Mongoose de Inscripción
│   ├── .env.example               Plantilla de configuración (sin credenciales)
│   └── package.json
├── frontend/
│   ├── index.html
│   ├── actividades.html
│   ├── inscripcion.html
│   ├── css/                       Un archivo de estilos por pantalla
│   ├── js/                        Un archivo de JavaScript por pantalla
│   ├── img/
│   └── data/actividades.json      Respaldo del Avance 2 (ya no se usa en las pantallas)
├── docs/                          ERS, trazabilidad y evidencia
└── README.md
```

## Arquitectura

```
Formulario HTML
   ↓ addEventListener("submit") + preventDefault()
Validaciones en JavaScript (expresiones regulares)
   ↓ fetch() POST con JSON.stringify()
Ruta Express → req.body → validación del servidor
   ↓ Modelo Mongoose
MongoDB Atlas
   ↓ respuesta HTTP + JSON
SweetAlert2 → GET actualizado → tarjetas o lista visible
```

El frontend nunca habla directamente con la base de datos: solo con la API de Express, que valida los datos otra vez antes de guardarlos.

## API REST

Todas las rutas empiezan con `http://localhost:3000/api`.

| Método | Ruta | Descripción | Respuestas |
|---|---|---|---|
| GET | `/actividades` | Lista todas las actividades | 200 + arreglo JSON |
| GET | `/actividades/:id` | Consulta una actividad por su `_id` | 200 + objeto, 400 si el id no es válido, 404 si no existe |
| POST | `/actividades` | Registra una actividad | 201 + actividad creada, 400 si los datos no son válidos |
| GET | `/inscripciones` | Lista las solicitudes (sin correo ni teléfono) | 200 + arreglo JSON |
| POST | `/inscripciones` | Registra una solicitud Pendiente | 201 + inscripción creada, 400 si los datos no son válidos, 404 si la actividad no existe |

Los errores responden con un JSON de la forma `{ "mensaje": "..." }`.

### Ejemplo: `POST /api/actividades`

```json
{
  "nombre": "Reforestación escolar",
  "categoria": "Ambiente",
  "ubicacion": "Cartago",
  "fecha": "2026-12-15",
  "cupos": 20
}
```

Respuesta (201):

```json
{
  "mensaje": "Actividad registrada correctamente",
  "actividad": { "_id": "...", "nombre": "Reforestación escolar", "...": "..." }
}
```

### Ejemplo: `POST /api/inscripciones`

El campo `referencia` es el `_id` de una actividad existente.

```json
{
  "nombre": "María Fernández",
  "correo": "maria@ejemplo.com",
  "telefono": "88887777",
  "referencia": "<_id de una actividad>",
  "motivacion": "Quiero aportar mi tiempo a la comunidad y aprender."
}
```

## Modelos de datos

### Actividad (colección `actividades`)

| Campo | Tipo | Reglas |
|---|---|---|
| `nombre` | String | Obligatorio |
| `categoria` | String | Obligatorio |
| `ubicacion` | String | Obligatorio |
| `fecha` | Date | Obligatorio, fecha válida |
| `cupos` | Number | Obligatorio, entero mayor que cero |
| `activa` | Boolean | Por defecto `true` |
| `organizacion` | String | Opcional |
| `imagen` | String | Opcional |

### Inscripción (colección `inscripciones`)

| Campo | Tipo | Reglas |
|---|---|---|
| `nombre` | String | Obligatorio, mínimo 3 caracteres |
| `correo` | String | Obligatorio, formato de correo válido |
| `telefono` | String | Obligatorio, exactamente 8 dígitos |
| `motivacion` | String | Obligatorio, mínimo 20 caracteres |
| `referencia` | ObjectId | Obligatorio, referencia (`ref`) a una **Actividad** existente |
| `estado` | String | Por defecto `"Pendiente"` |
| `fecha_registro` | Date | Por defecto la fecha actual |

**Relación:** cada inscripción apunta a una actividad mediante `referencia`. Al listar inscripciones, el backend usa `populate` para mostrar el nombre de la actividad.

## Validaciones

- **Frontend:** campos obligatorios, correo y teléfono con expresiones regulares, motivación con al menos 20 caracteres tras `trim()`, cupos como entero mayor que cero y fecha no anterior a hoy. Los errores y confirmaciones se muestran con SweetAlert2.
- **Backend:** repite las validaciones esenciales, porque la API puede llamarse directamente desde Postman o Thunder Client. Un error 400, 404 o 500 nunca muestra el mensaje de éxito en la página.
- Mientras se envía un formulario, el botón queda deshabilitado para evitar clics duplicados.

## Datos de demostración

La base debe tener **al menos cinco actividades** antes de la demostración. Se pueden registrar desde el formulario de `actividades.html` o con `POST /api/actividades`:

| Nombre | Categoría | Ubicación | Fecha | Cupos |
|---|---|---|---|---|
| Alfabetización digital | Educación | Puntarenas | 2026-12-12 | 15 |
| Feria de adopción | Animal | Cartago | 2026-12-20 | 20 |
| Campaña de reciclaje | Ambiente | Alajuela | 2026-12-15 | 12 |
| Acompañamiento a adultos mayores | Apoyo comunitario | Heredia | 2026-12-18 | 10 |
| Limpieza de playa | Ambiente | Limón | 2027-01-21 | 25 |

> La fecha debe ser de hoy en adelante: las actividades con fecha pasada no se muestran en el listado.
> Todos los datos son ficticios. No se deben registrar personas reales.

## Cómo probar el sistema

### Probar la API (GET y POST)

Con el backend encendido:

1. **GET:** abrir `http://localhost:3000/api/actividades` en el navegador. Debe mostrar el arreglo JSON de actividades.
2. **POST válido:** en Thunder Client o Postman, enviar `POST http://localhost:3000/api/actividades` con el cuerpo JSON del ejemplo anterior. Debe responder **201**.
3. **POST inválido:** repetir el envío con `"cupos": -5`. Debe responder **400** con un mensaje que explica el error.
4. **Inscripciones:** abrir `http://localhost:3000/api/inscripciones`. Muestra solo nombre, actividad y estado.

### Prueba funcional completa

1. Iniciar el backend (`npm run dev`) y abrir el frontend con Live Server.
2. En `actividades.html`, comprobar que se muestran al menos cinco actividades.
3. Registrar una actividad nueva con el formulario: aparece el mensaje de éxito y la actividad entra al listado.
4. En `inscripcion.html`, verificar que el select incluye la actividad nueva y enviar una inscripción válida.
5. Comprobar que la solicitud aparece en "Solicitudes registradas" con la actividad correcta y estado **Pendiente**.
6. Recargar ambas páginas y reiniciar el backend: la información sigue ahí porque está en MongoDB.
7. Probar un correo o teléfono inválido: la validación lo detiene y muestra un SweetAlert2 de error.
8. Enviar una petición incorrecta directamente a la API (por ejemplo, un `POST` sin `nombre`) y observar la respuesta 400.

## Alcance y límites

Esta entrega se centra en **registrar y listar** actividades e inscripciones con persistencia real. Quedan fuera del alcance:

- Inicio de sesión, cuentas de usuario y roles.
- Editar o eliminar registros (no hay `PUT` ni `DELETE`).
- Aprobar o rechazar solicitudes y descontar cupos: crear una inscripción solo registra una solicitud **Pendiente**.
- Despliegue en internet: la demostración es local.

Mejoras futuras posibles: mostrar los textos con `textContent` en lugar de `innerHTML`, validar duplicados, y agregar gestión de solicitudes por parte de las organizaciones.