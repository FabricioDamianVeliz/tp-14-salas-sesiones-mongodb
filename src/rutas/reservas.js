const express = require("express");
const { validarReservaHTML } = require("../middleware/reservas.js");
const { exigirSesionWeb } = require("../middleware/autenticacion.js");

function crearRutasReservas(controlador) {
  const router = express.Router();

  // Rutas públicas
  router.get("/", controlador.mostrarInicio);
  router.get("/estado", controlador.obtenerEstado);
  router.get("/reservas", controlador.listarReservasHTML);

  // Formularios y envíos de escritura protegidos
  router.get("/reservas/nueva", exigirSesionWeb, controlador.mostrarFormulario);
  router.post(
    "/reservas",
    exigirSesionWeb,
    validarReservaHTML,
    controlador.crearReservaHTML,
  );
  router.get(
    "/reservas/:id/editar",
    exigirSesionWeb,
    controlador.mostrarFormularioEdicion,
  );
  router.post(
    "/reservas/:id/editar",
    exigirSesionWeb,
    controlador.editarReservaHTML,
  );
  router.get(
    "/reservas/:id/estado",
    exigirSesionWeb,
    controlador.mostrarFormularioEstado,
  );
  router.post(
    "/reservas/:id/estado",
    exigirSesionWeb,
    controlador.cambiarEstadoHTML,
  );
  router.get(
    "/reservas/:id/eliminar",
    exigirSesionWeb,
    controlador.mostrarConfirmacionEliminar,
  );
  router.post(
    "/reservas/:id/eliminar",
    exigirSesionWeb,
    controlador.eliminarReservaHTML,
  );

  // Detalle público (siempre después de /reservas/nueva)
  router.get("/reservas/:id", controlador.mostrarDetalleHTML);

  return router;
}

module.exports = { crearRutasReservas };
