const express = require("express");
const {
  validarReservaAPI,
  validarPutApi,
  validarPatchApi,
} = require("../middleware/reservas.js");
const { exigirSesionAPI } = require("../middleware/autenticacion.js");

function crearRutasApiReservas(controlador) {
  const router = express.Router();

  // Consultas públicas
  router.get("/reservas", controlador.listarReservasAPI);
  router.get("/reservas/consulta", controlador.consultarReservasAPI);
  router.get("/reservas/:id", controlador.obtenerReservaPorIdAPI);

  // Escrituras protegidas (exigirSesionAPI antes de las validaciones)
  router.post(
    "/reservas",
    exigirSesionAPI,
    validarReservaAPI,
    controlador.crearReservaAPI,
  );
  router.put(
    "/reservas/:id",
    exigirSesionAPI,
    validarPutApi,
    controlador.actualizarReservaAPI,
  );
  router.patch(
    "/reservas/:id",
    exigirSesionAPI,
    validarPatchApi,
    controlador.modificarParcialAPI,
  );
  router.delete(
    "/reservas/:id",
    exigirSesionAPI,
    controlador.eliminarReservaAPI,
  );

  return router;
}

module.exports = { crearRutasApiReservas };
