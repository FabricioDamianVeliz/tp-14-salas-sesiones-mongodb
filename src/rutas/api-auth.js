const express = require("express");

function crearRutasApiAuth(controladorAuth) {
  const router = express.Router();

  router.post("/registro", controladorAuth.registrarAPI);
  router.post("/login", controladorAuth.loginAPI);
  router.get("/sesion", controladorAuth.obtenerSesionAPI);
  router.post("/salir", controladorAuth.salirAPI);

  return router;
}

module.exports = { crearRutasApiAuth };
