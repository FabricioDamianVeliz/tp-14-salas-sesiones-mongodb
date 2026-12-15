const path = require("node:path");
const express = require("express");
const expressLayouts = require("express-ejs-layouts");
const morgan = require("morgan");
const mongoose = require("mongoose");
const session = require("express-session");
const MongoStore = require("connect-mongo");

const {
  identificarSolicitud,
  medirDuracion,
} = require("./middleware/solicitudes.js");
const { cargarUsuarioVista } = require("./middleware/autenticacion.js");
const { crearControladorReservas } = require("./controladores/reservas.js");
const { crearControladorAuth } = require("./controladores/auth.js");
const { crearRutasReservas } = require("./rutas/reservas.js");
const { crearRutasApiReservas } = require("./rutas/api-reservas.js");
const { crearRutasAuth } = require("./rutas/auth.js");
const { crearRutasApiAuth } = require("./rutas/api-auth.js");

function crearApp(
  servicioReservas,
  servicioUsuarios,
  entorno = "development",
  sessionSecret = "",
) {
  const app = express();

  // Configuración de vistas EJS y layout principal
  app.set("view engine", "ejs");
  app.set("views", path.join(__dirname, "..", "views"));
  app.use(expressLayouts);
  app.set("layout", "layouts/main");

  // Middlewares globales y de trazabilidad (define res.locals.solicitudId)
  app.use(identificarSolicitud);
  app.use(medirDuracion);

  if (entorno !== "test") {
    app.use(morgan("dev"));
  }
  app.use(express.urlencoded({ extended: false }));
  app.use(express.json());
  app.use(express.static(path.join(__dirname, "..", "public")));

  // Sesiones persistentes en MongoDB reutilizando el cliente conectado de Mongoose
  app.use(
    session({
      name: "reservas.sid",
      secret: sessionSecret,
      resave: false,
      saveUninitialized: false,
      store: MongoStore.create({
        client: mongoose.connection.getClient(),
        collectionName: "sesiones",
        ttl: 60 * 60,
      }),
      cookie: {
        httpOnly: true,
        sameSite: "lax",
        maxAge: 60 * 60 * 1000,
        secure: entorno === "production",
      },
    }),
  );

  // Compartir usuario de la sesión con todas las vistas (incluye 404 y 500)
  app.use(cargarUsuarioVista);

  // Instanciar controladores
  const controladorReservas = crearControladorReservas(servicioReservas);
  const controladorAuth = crearControladorAuth(servicioUsuarios);

  // Montar rutas API y HTML
  app.use("/api/auth", crearRutasApiAuth(controladorAuth));
  app.use("/api", crearRutasApiReservas(controladorReservas));
  app.use("/auth", crearRutasAuth(controladorAuth));
  app.use("/", crearRutasReservas(controladorReservas));

  // 404 para rutas no encontradas (JSON para /api, HTML para el resto)
  app.use((req, res) => {
    if (req.originalUrl.startsWith("/api")) {
      return res.status(404).json({ error: "Endpoint de API no encontrado." });
    }
    res.status(404).render("no-encontrado", {
      titulo: "Página no encontrada",
      seccion: "No encontrado",
      mensaje: "La ruta solicitada no existe en el sistema.",
    });
  });

  // Middleware de manejo de errores (4 parámetros)
  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
      return res
        .status(400)
        .json({ error: "JSON mal formado en el cuerpo de la solicitud." });
    }

    console.error("Error interno:", err.name, err.message);

    if (req.originalUrl.startsWith("/api")) {
      if (err.name === "ValidationError" || err.name === "CastError") {
        return res.status(400).json({ error: "Datos o ID inválidos." });
      }
      return res.status(500).json({ error: "Error interno del servidor." });
    }

    // Rama de edición completa: vuelve a editar conservando valores si Mongoose rechaza
    if (
      (err.name === "ValidationError" || err.name === "CastError") &&
      res.locals.contextoEdicion
    ) {
      return res.status(400).render("reservas/editar", {
        titulo: "Reservas de Salas",
        seccion: "Editar reserva",
        id: res.locals.contextoEdicion.id,
        error: "Datos inválidos rechazados por el modelo.",
        errores: ["Datos inválidos rechazados por el modelo."],
        valores: res.locals.contextoEdicion.valores || {},
      });
    }

    // Rama de cambio parcial de estado: vuelve a estado conservando valores si Mongoose rechaza
    if (
      (err.name === "ValidationError" || err.name === "CastError") &&
      res.locals.contextoEstado
    ) {
      return res.status(400).render("reservas/estado", {
        titulo: "Reservas de Salas",
        seccion: "Cambiar estado",
        id: res.locals.contextoEstado.id,
        error: "Estado inválido rechazado por el modelo.",
        valores: res.locals.contextoEstado.valores || {},
      });
    }

    res.status(500).render("no-encontrado", {
      titulo: "Error interno del servidor",
      seccion: "Error 500",
      mensaje: "Ocurrió un fallo inesperado al procesar la solicitud.",
    });
  });

  return app;
}

module.exports = { crearApp };
