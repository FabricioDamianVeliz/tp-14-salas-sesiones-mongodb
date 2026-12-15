const express = require("express");

function crearRutasAuth(controladorAuth) {
  const router = express.Router();

  router.get("/registro", controladorAuth.mostrarRegistro);
  router.post("/registro", controladorAuth.registrarWeb);
  router.get("/login", controladorAuth.mostrarLogin);
  router.post("/login", controladorAuth.loginWeb);
  router.post("/salir", controladorAuth.salirWeb);

  return router;
}

module.exports = { crearRutasAuth };
