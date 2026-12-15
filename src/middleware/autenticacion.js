function cargarUsuarioVista(req, res, next) {
  res.locals.usuario = req.session?.usuario || null;
  next();
}

function exigirSesionAPI(req, res, next) {
  if (!req.session || !req.session.usuario) {
    return res.status(401).json({
      error: "Debés iniciar sesión para realizar esta operación.",
    });
  }
  next();
}

function exigirSesionWeb(req, res, next) {
  if (!req.session || !req.session.usuario) {
    return res.redirect(303, "/auth/login");
  }
  next();
}

module.exports = {
  cargarUsuarioVista,
  exigirSesionAPI,
  exigirSesionWeb,
};
